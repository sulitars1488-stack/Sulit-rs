import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { ArrowRight, GraduationCap, Search, ShieldCheck, Users, X, LogIn, LogOut, Plus, CheckCircle2 } from "lucide-react";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

const demoSchools = [
  "Janus Pannonius Gimnázium",
  "Nagy Lajos Gimnázium",
  "Pécsi Leőwey Klára Gimnázium",
  "Kaposvári Táncsics Mihály Gimnázium",
  "Szigetvári Zrínyi Miklós Gimnázium és Technikum",
  "Kaposvári Eötvös Loránd Műszaki Technikum és Kollégium",
  "Budapest – példa iskola"
];

function App() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [schoolSearch, setSchoolSearch] = useState("");
  const [choice, setChoice] = useState("jelentkezem");
  const [selected, setSelected] = useState([]);
  const [matches, setMatches] = useState([]);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState(!supabase);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
    return () => listener.subscription.unsubscribe();
  }, []);

  const filteredSchools = useMemo(() => {
    const q = schoolSearch.trim().toLocaleLowerCase("hu");
    if (!q) return demoSchools.slice(0, 5);
    return demoSchools.filter(s => s.toLocaleLowerCase("hu").includes(q));
  }, [schoolSearch]);

  async function signIn() {
    if (!supabase) {
      setNotice("Ez most bemutató mód. Az éles belépéshez a felelős felnőttel be kell állítani az adatbázist.");
      return;
    }
    if (!email.trim()) return setNotice("Add meg az e-mail-címedet.");
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim() });
    setLoading(false);
    setNotice(error ? error.message : "Belépési linket küldtünk az e-mail-címedre.");
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setNotice("Kijelentkeztél.");
  }

  async function addSchool(school) {
    if (selected.some(s => s.name === school)) return;
    const item = { name: school, intent: choice };
    const next = [...selected, item];
    setSelected(next);
    setSchoolSearch("");
    if (supabase && session?.user) {
      const { error } = await supabase.from("school_choices").insert({
        user_id: session.user.id, school_name: school, intent: choice
      });
      if (error) setNotice("A mentés nem sikerült: " + error.message);
      else setNotice("Iskolaválasztás elmentve.");
    } else {
      setNotice("Hozzáadva a bemutatóhoz. Éles mentéshez bejelentkezés és adatbázis szükséges.");
    }
  }

  async function loadMatches(schoolName) {
    if (!supabase || !session?.user) {
      setMatches([{ nickname: "MintaDiák01" }, { nickname: "Sulitárs_08" }]);
      setNotice("Ezek bemutató profilok, nem valódi felhasználók.");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.rpc("find_school_matches", {
      target_school: schoolName
    });
    setLoading(false);
    if (error) {
      setNotice("Az egyezések betöltése nem sikerült. Ellenőrizd az adatbázis beállításait.");
      return;
    }
    setMatches((data || []).map(row => ({ nickname: row.nickname })));
    setNotice("Az egyezések csak olyan profilokat mutatnak, amelyek tulajdonosa bekapcsolta a láthatóságot.");
  }

  async function saveProfile() {
    if (!nickname.trim()) return setNotice("Válassz egy becenevet.");
    if (!supabase || !session?.user) return setNotice("A profil mentéséhez éles bejelentkezés szükséges.");
    setLoading(true);
    const { error } = await supabase.from("profiles").upsert({
      id: session.user.id, nickname: nickname.trim(), discoverable: true
    });
    setLoading(false);
    setNotice(error ? "Nem sikerült menteni a profilt: " + error.message : "Profil mentve.");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><GraduationCap size={21}/></span><span>SULITÁRS</span></a>
        <div className="top-actions">
          <span className={`mode ${supabase ? "live" : ""}`}>{supabase ? "Adatbázis csatlakoztatva" : "Bemutató mód"}</span>
          {session ? <button className="ghost small" onClick={signOut}><LogOut size={16}/> Kilépés</button> : <a className="ghost small" href="#belepes"><LogIn size={16}/> Belépés</a>}
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="pulse"/> ORSZÁGOS ISKOLAVÁLASZTÓ KÖZÖSSÉG</div>
            <h1>Lehet, hogy már most<br/><span>egy suliba készültök.</span></h1>
            <p>Jelöld meg, melyik iskola érdekel, és találd meg azokat, akik ugyanoda készülnek.</p>
            <a className="primary" href="#iskolak">Iskolát választok <ArrowRight size={18}/></a>
            <div className="hero-note"><ShieldCheck size={16}/> Becenévvel is használható. A profilod láthatóságát te szabályozod.</div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
            <div className="school-card"><div className="school-icon"><GraduationCap size={28}/></div><div><b>Közös cél</b><small>Ugyanaz az iskola</small></div><CheckCircle2 className="check" size={22}/></div>
            <div className="avatar a1">S</div><div className="avatar a2">D</div><div className="avatar a3">M</div>
            <div className="match-pill"><Users size={16}/> Lehetséges sulistársak</div>
          </div>
        </section>

        <section className="stats">
          <div><b>01</b><span>Válaszd ki az iskolát</span></div><div><b>02</b><span>Jelöld meg a szándékod</span></div><div><b>03</b><span>Fedezd fel az egyezéseket</span></div>
        </section>

        <section className="workspace" id="iskolak">
          <div className="section-heading"><div><div className="eyebrow dark">KEZDJÜK AZ ISKOLAVÁLASZTÁSSAL</div><h2>Melyik suli érdekel?</h2><p>Akár több iskolát is megjelölhetsz.</p></div><div className="heading-icon"><Search size={23}/></div></div>
          <div className="chooser-grid">
            <div className="panel">
              <label className="field-label">Iskola neve</label>
              <div className="searchbox"><Search size={18}/><input value={schoolSearch} onChange={e => setSchoolSearch(e.target.value)} placeholder="Kezdj el begépelni egy iskola nevet…"/></div>
              <label className="field-label space-top">Mit jelent számodra ez az iskola?</label>
              <div className="choice-row">
                <button className={choice === "jelentkezem" ? "choice active" : "choice"} onClick={() => setChoice("jelentkezem")}>Oda jelentkezem</button>
                <button className={choice === "érdekel" ? "choice active" : "choice"} onClick={() => setChoice("érdekel")}>Csak érdekel</button>
              </div>
              <div className="school-results">
                {filteredSchools.length ? filteredSchools.map(s => <button key={s} className="school-result" onClick={() => addSchool(s)}><span className="school-result-icon"><GraduationCap size={17}/></span><span>{s}</span><Plus size={17}/></button>) : <div className="empty">Nincs találat a mintalistában. Az éles változatban országos, ellenőrzött iskolajegyzék lesz.</div>}
              </div>
              <div className="privacy-hint"><ShieldCheck size={16}/> Csak az iskolaválasztásod egyezik másokéval; pontos lakcímet nem kérünk.</div>
            </div>
            <div className="panel selected-panel">
              <div className="selected-title"><h3>Az én iskoláim</h3><span>{selected.length}</span></div>
              {selected.length === 0 ? <div className="empty-state"><div className="empty-icon"><GraduationCap size={26}/></div><b>Még nincs kiválasztott iskolád</b><p>A keresőben válassz egyet a kezdéshez.</p></div> : selected.map(s => <div className="selected-school" key={s.name}><div className="school-result-icon"><GraduationCap size={17}/></div><div className="selected-name"><b>{s.name}</b><small>{s.intent === "jelentkezem" ? "Oda jelentkezem" : "Csak érdekel"}</small></div><button className="text-button" onClick={() => loadMatches(s.name)}>Egyezések <ArrowRight size={15}/></button></div>)}
              {matches.length > 0 && <div className="matches"><h4>Egyezések – bemutató nézet</h4>{matches.map((m,i)=><div className="match-row" key={i}><div className="mini-avatar">{m.nickname.slice(0,1).toUpperCase()}</div><span>{m.nickname}</span><span className="match-label">közös suli</span></div>)}</div>}
            </div>
          </div>
        </section>

        <section className="account" id="belepes">
          <div className="account-copy"><div className="eyebrow dark">SAJÁT PROFIL</div><h2>Ismerjenek meg<br/>a leendő sulistársaid.</h2><p>Válassz egy becenevet. A valódi neved és a pontos lakcímed nem jelenik meg másoknak.</p></div>
          <div className="account-form">
            <label className="field-label">Becenév</label><input className="plain-input" value={nickname} onChange={e=>setNickname(e.target.value)} placeholder="pl. Sulis_Anna"/>
            <button className="secondary full" onClick={saveProfile} disabled={loading}>Profil mentése <ArrowRight size={17}/></button>
            <div className="divider-label"><span>vagy belépés e-maillel</span></div>
            <label className="field-label">E-mail-cím</label><input className="plain-input" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nev@email.hu"/>
            <button className="primary full" onClick={signIn} disabled={loading}>{loading ? "Folyamatban…" : "Belépési link küldése"} <ArrowRight size={17}/></button>
            <small className="form-foot">Az e-mail-címed nem lesz nyilvános profiladat.</small>
          </div>
        </section>

        <section className="safety">
          <div className="safety-icon"><ShieldCheck size={24}/></div><div><h3>Biztonság az első</h3><p>A nyilvános indulás előtt szükséges a felnőtt üzemeltetővel ellenőrizni az adatvédelmi és gyermekvédelmi feltételeket. Az első változat nem tartalmaz nyílt privát chatet, pontos helyadatot vagy nyilvános teljes nevet.</p></div>
        </section>
      </main>

      <footer><a className="brand" href="#"><span className="brand-mark"><GraduationCap size={18}/></span><span>SULITÁRS</span></a><span>Találkozzatok még a becsengetés előtt.</span><small>Korai tesztverzió · 2026</small></footer>
      {notice && <div className="toast" role="status"><span>{notice}</span><button onClick={()=>setNotice("")} aria-label="Bezárás"><X size={16}/></button></div>}
    </div>
  );
}

export default App;