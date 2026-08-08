import { useEffect, useState } from "react";
import { Plus, Trash2, ExternalLink, Github, Save, Eye } from "lucide-react";

const API = "http://localhost:5000/api";

function Section({ title, children }) {
  return <section className="bg-white rounded-2xl border p-5 shadow-sm mb-5">
    <h2 className="font-bold text-lg mb-4">{title}</h2>{children}
  </section>;
}

function App() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("editor");
  const [saving, setSaving] = useState(false);

  async function load() {
    const r = await fetch(`${API}/portfolio`);
    setData(await r.json());
  }

  useEffect(() => { load(); }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    const body = {
      name: data.name, headline: data.headline, bio: data.bio,
      email: data.email, location: data.location, avatarUrl: data.avatarUrl
    };
    const r = await fetch(`${API}/portfolio`, {
      method: "PUT", headers: {"Content-Type": "application/json"},
      body: JSON.stringify(body)
    });
    setData(await r.json());
    setSaving(false);
  }

  async function add(route, body) {
    await fetch(`${API}/${route}`, {
      method: "POST", headers: {"Content-Type": "application/json"},
      body: JSON.stringify(body)
    });
    load();
  }

  async function remove(route, id) {
    await fetch(`${API}/${route}/${id}`, { method: "DELETE" });
    load();
  }

  if (!data) return <div className="min-h-screen grid place-items-center">Loading...</div>;

  return (
    <div className="min-h-screen">
      <header className="bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-5 py-5 flex items-center justify-between">
          <h1 className="text-xl font-black">Portfolio Builder</h1>
          <div className="flex gap-2">
            <button onClick={() => setTab("editor")} className={`px-4 py-2 rounded-lg ${tab==="editor"?"bg-white text-slate-950":"bg-slate-800"}`}>Editor</button>
            <button onClick={() => setTab("preview")} className={`px-4 py-2 rounded-lg flex gap-2 items-center ${tab==="preview"?"bg-white text-slate-950":"bg-slate-800"}`}><Eye size={17}/> Preview</button>
          </div>
        </div>
      </header>

      {tab === "editor" ? (
        <main className="max-w-5xl mx-auto p-5">
          <form onSubmit={saveProfile}>
            <Section title="Profile">
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  ["name","Name"],["headline","Headline"],["email","Email"],["location","Location"],["avatarUrl","Avatar URL"]
                ].map(([key,label]) =>
                  <input key={key} className="border rounded-xl px-4 py-3" placeholder={label}
                    value={data[key] || ""} onChange={e=>setData({...data,[key]:e.target.value})}/>
                )}
              </div>
              <textarea className="border rounded-xl px-4 py-3 w-full mt-4 min-h-28" placeholder="Bio"
                value={data.bio || ""} onChange={e=>setData({...data,bio:e.target.value})}/>
              <button className="mt-4 bg-slate-950 text-white px-5 py-3 rounded-xl flex items-center gap-2">
                <Save size={17}/> {saving ? "Saving..." : "Save Profile"}
              </button>
            </Section>
          </form>

          <ListSection title="Skills" items={data.skills} route="skills"
            fields={[["name","Skill"]]} onAdd={add} onRemove={remove}/>

          <ListSection title="Projects" items={data.projects} route="projects"
            fields={[["title","Title"],["description","Description"],["url","Live URL"],["github","GitHub URL"]]}
            onAdd={add} onRemove={remove}/>

          <ListSection title="Experience" items={data.experiences} route="experiences"
            fields={[["company","Company"],["role","Role"],["startDate","Start"],["endDate","End"],["description","Description"]]}
            onAdd={add} onRemove={remove}/>

          <ListSection title="Education" items={data.education} route="education"
            fields={[["school","School"],["degree","Degree"],["year","Year"]]}
            onAdd={add} onRemove={remove}/>

          <ListSection title="Social Links" items={data.socials} route="socials"
            fields={[["platform","Platform"],["url","URL"]]}
            onAdd={add} onRemove={remove}/>
        </main>
      ) : <Preview data={data}/>}
    </div>
  );
}

function ListSection({ title, items, fields, route, onAdd, onRemove }) {
  const empty = Object.fromEntries(fields.map(([key]) => [key, ""]));
  const [form, setForm] = useState(empty);

  function submit(e) {
    e.preventDefault();
    if (!Object.values(form).some(Boolean)) return;
    onAdd(route, form);
    setForm(empty);
  }

  return <Section title={title}>
    <form onSubmit={submit} className="grid md:grid-cols-2 gap-3 mb-5">
      {fields.map(([key,label]) => (
        <input key={key} className="border rounded-xl px-4 py-3" placeholder={label}
          value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>
      ))}
      <button className="bg-slate-900 text-white rounded-xl px-4 py-3 flex items-center justify-center gap-2">
        <Plus size={17}/> Add
      </button>
    </form>
    <div className="space-y-2">
      {items.map(item => (
        <div key={item.id} className="flex items-center justify-between border rounded-xl p-3">
          <div className="min-w-0">
            <div className="font-semibold">{item.title || item.name || item.role || item.degree || item.platform || item.company}</div>
            <div className="text-sm text-slate-500 truncate">{item.description || item.url || item.school || ""}</div>
          </div>
          <button onClick={()=>onRemove(route,item.id)} className="p-2 text-red-600"><Trash2 size={18}/></button>
        </div>
      ))}
    </div>
  </Section>;
}

function Preview({ data }) {
  return <main className="bg-slate-950 min-h-[calc(100vh-73px)] text-white">
    <div className="max-w-5xl mx-auto px-5 py-16">
      <div className="flex flex-col md:flex-row gap-7 items-start">
        {data.avatarUrl && <img src={data.avatarUrl} className="w-28 h-28 rounded-full object-cover border-4 border-white/20"/>}
        <div>
          <p className="text-cyan-300 font-semibold">{data.headline}</p>
          <h1 className="text-5xl font-black mt-2">{data.name}</h1>
          <p className="text-slate-300 mt-4 max-w-2xl leading-7">{data.bio}</p>
          <p className="text-slate-400 mt-3">{data.location} {data.email && `• ${data.email}`}</p>
        </div>
      </div>

      <div className="mt-14">
        <h2 className="text-2xl font-bold mb-4">Skills</h2>
        <div className="flex flex-wrap gap-2">
          {data.skills.map(s=><span className="bg-white/10 px-3 py-2 rounded-lg" key={s.id}>{s.name}</span>)}
        </div>
      </div>

      <div className="mt-14">
        <h2 className="text-2xl font-bold mb-5">Projects</h2>
        <div className="grid md:grid-cols-2 gap-5">
          {data.projects.map(p=><article key={p.id} className="bg-white/10 rounded-2xl p-6">
            <h3 className="text-xl font-bold">{p.title}</h3>
            <p className="text-slate-300 mt-2">{p.description}</p>
            <div className="flex gap-4 mt-5">
              {p.url && <a href={p.url} target="_blank" className="flex gap-1 items-center text-cyan-300"><ExternalLink size={15}/>Live</a>}
              {p.github && <a href={p.github} target="_blank" className="flex gap-1 items-center text-cyan-300"><Github size={15}/>GitHub</a>}
            </div>
          </article>)}
        </div>
      </div>

      <div className="mt-14 grid md:grid-cols-2 gap-10">
        <div><h2 className="text-2xl font-bold mb-5">Experience</h2>
          {data.experiences.map(x=><div key={x.id} className="mb-6"><b>{x.role}</b><div>{x.company}</div><small className="text-slate-400">{x.startDate} - {x.endDate}</small><p className="text-slate-300 mt-1">{x.description}</p></div>)}
        </div>
        <div><h2 className="text-2xl font-bold mb-5">Education</h2>
          {data.education.map(x=><div key={x.id} className="mb-6"><b>{x.degree}</b><div>{x.school}</div><small className="text-slate-400">{x.year}</small></div>)}
        </div>
      </div>

      <footer className="mt-16 pt-6 border-t border-white/10 flex flex-wrap gap-5">
        {data.socials.map(s=><a key={s.id} href={s.url} target="_blank" className="text-cyan-300">{s.platform}</a>)}
      </footer>
    </div>
  </main>;
}

export default App;
