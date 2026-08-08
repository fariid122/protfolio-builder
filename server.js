import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";

dotenv.config();
const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

const include = {
  skills: true,
  projects: true,
  experiences: true,
  education: true,
  socials: true
};

async function getPortfolio() {
  let portfolio = await prisma.portfolio.findFirst({ include });
  if (!portfolio) {
    portfolio = await prisma.portfolio.create({
      data: { name: "Your Name" },
      include
    });
  }
  return portfolio;
}

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/portfolio", async (req, res) => {
  try {
    res.json(await getPortfolio());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/portfolio", async (req, res) => {
  try {
    const current = await getPortfolio();
    const allowed = ["name", "headline", "bio", "email", "location", "avatarUrl"];
    const data = Object.fromEntries(
      allowed.filter(k => req.body[k] !== undefined).map(k => [k, String(req.body[k])])
    );
    const portfolio = await prisma.portfolio.update({
      where: { id: current.id },
      data,
      include
    });
    res.json(portfolio);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const resourceMap = {
  skills: "skill",
  projects: "project",
  experiences: "experience",
  education: "education",
  socials: "social"
};

for (const [route, modelName] of Object.entries(resourceMap)) {
  app.post(`/api/${route}`, async (req, res) => {
    try {
      const portfolio = await getPortfolio();
      const data = { ...req.body, portfolioId: portfolio.id };
      const item = await prisma[modelName].create({ data });
      res.status(201).json(item);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });

  app.delete(`/api/${route}/:id`, async (req, res) => {
    try {
      await prisma[modelName].delete({ where: { id: Number(req.params.id) } });
      res.json({ success: true });
    } catch (e) {
      res.status(404).json({ error: e.message });
    }
  });
}

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
