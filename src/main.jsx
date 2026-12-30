import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Archive, CalendarDays, Check, ChevronDown, ChevronRight, CircleCheck, Command, Filter, Flag, Inbox, Layers, ListTodo, Menu, Moon, MoreHorizontal, PanelLeftClose, PanelLeftOpen, Plus, Search, SlidersHorizontal, Sun, Trash2, X} from 'lucide-react';
import {InProgressIcon,ToDoIcon,DoneIcon} from './vendor/status';
import {priorities} from './vendor/priorities';
import {KEY,PROJECTS,STATUSES,LABELS,PRIORITIES,PRIORITY_LABELS,today,load,save,create,update,remove,toggle,viewTasks} from './model';
import '@fontsource-variable/inter';
import './circle-tokens.css';
import './styles.css';

const sections=[{id:'all',name:'Все задачи',icon:Inbox},{id:'today',name:'Сегодня',icon:CalendarDays},{id:'active',name:'Активные',icon:ListTodo},{id:'done',name:'Выполнено',icon:CircleCheck}];
const statusIcon={progress:InProgressIcon,todo:ToDoIcon,done:DoneIcon};
const byProject=id=>PROJECTS.find(x=>x.id===id);
const fmtDate=value=>value?new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short'}).format(new Date(value+'T12:00:00')):'';
const taskCode=id=>'FOC-'+String(id).padStart(3,'0');
const storage={getItem:key=>window.localStorage.getItem(key),setItem:(key,value)=>window.localStorage.setItem(key,value)};
function Status({status}){const Icon=statusIcon[status]||ToDoIcon;return <Icon/>}
function Priority({priority}){const Icon=(priorities.find(p=>p.id===priority)||priorities[0]).icon;return <Icon aria-label={PRIORITY_LABELS[priority]}/>}
function Button({children,variant='ghost',className='',...rest}){return <button className={['btn',variant,className].join(' ')} {...rest}>{children}</button>}
function Badge({project}){const p=byProject(project);return p?<span className="badge"><span className="color-dot" style={{background:p.color}}/>{p.name}</span>:null}
function App(){
 const [state,setState]=useState(()=>load(storage));
 const [section,setSection]=useState('all');
 const [query,setQuery]=useState('');
 const [priority,setPriority]=useState('all');
 const [sort,setSort]=useState('priority');
 const [selected,setSelected]=useState(null);
 const [modal,setModal]=useState(null);
 const [collapsed,setCollapsed]=useState(false);
 const [mobileNav,setMobileNav]=useState(false);
 const [folded,setFolded]=useState({});
 const [storageOk,setStorageOk]=useState(true);
 const [toast,setToast]=useState(null);
 const searchRef=useRef(null);
 const timer=useRef(null);
 const selectedTask=state.tasks.find(t=>t.id===selected);
 useEffect(()=>{document.documentElement.classList.toggle('dark',state.theme==='dark');setStorageOk(save(storage,state))},[state]);
 const filtered=useMemo(()=>viewTasks(state.tasks,section,query,priority,sort),[state.tasks,section,query,priority,sort]);
 const counts=Object.fromEntries([...sections,...PROJECTS].map(x=>[x.id,viewTasks(state.tasks,x.id).length]));
 const current=sections.find(x=>x.id===section)||byProject(section);
 const openNew=(status='todo')=>setModal({status,title:'',project:byProject(section)?section:'',priority:'no-priority',due:section==='today'?today():'',note:''});
 function navigate(id){setSection(id);setSelected(null);setMobileNav(false);setQuery('');setPriority('all');setFolded({})}
 function notify(text,undo){clearTimeout(timer.current);setToast({text,undo});timer.current=setTimeout(()=>setToast(null),6500)}
 function deleteTask(id){const old=state.tasks.find(t=>t.id===id);if(!old)return;setState(s=>remove(s,id));setSelected(null);notify('Задача удалена',()=>setState(s=>({...s,tasks:[old,...s.tasks]})))}
 function clearDemo(){const demo=state.tasks.filter(t=>t.demo);setState(s=>({...s,tasks:s.tasks.filter(t=>!t.demo)}));setSelected(null);notify('Примеры удалены',()=>setState(s=>({...s,tasks:[...s.tasks,...demo]})))}
 function onCreate(e){e.preventDefault();if(!modal.title.trim())return;const nextId=state.nextId;setState(s=>create(s,modal));setModal(null);setQuery('');setPriority('all');navigate('all');setSelected(nextId);notify('Задача создана')}
 useEffect(()=>{function key(e){if(e.key==='Escape'){setModal(null);setSelected(null);setMobileNav(false);return}if(e.target instanceof HTMLElement&&['INPUT','TEXTAREA','SELECT','BUTTON'].includes(e.target.tagName))return;if(e.key.toLowerCase()==='c'&&!e.ctrlKey&&!e.metaKey&&!modal){e.preventDefault();openNew()}if(e.key==='/'&&!modal){e.preventDefault();searchRef.current?.focus()}}document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[modal,section]);
 const demoCount=state.tasks.filter(t=>t.demo).length;
 return <div className={'shell '+(collapsed?'collapsed':'')}>
 {mobileNav&&<div className="nav-scrim" onClick={()=>setMobileNav(false)}/>}
 <aside className={'sidebar '+(mobileNav?'mobile-open':'')} aria-label="Навигация">
  <div className="workspace"><span className="mark"><Layers size={17} strokeWidth={2.2}/></span><strong>Focus</strong><span className="workspace-type">Личный</span><Button className="square" onClick={()=>openNew()} aria-label="Создать задачу" title="Создать задачу"><Plus size={19}/></Button></div>
  <div className="sidebar-inner"><div className="side-label">Рабочее пространство</div>
  <nav>{sections.map(({id,name,icon:Icon})=><button key={id} className={'nav-link '+(section===id?'active':'')} aria-current={section===id?'page':undefined} onClick={()=>navigate(id)}><Icon size={16}/><span>{name}</span><small>{counts[id]}</small></button>)}</nav>
  <div className="side-label projects-label">Проекты</div>
  <nav>{PROJECTS.map(p=><button key={p.id} className={'nav-link '+(section===p.id?'active':'')} onClick={()=>navigate(p.id)}><span className="project-icon" style={{color:p.color}}><Layers size={16}/></span><span>{p.name}</span><small>{counts[p.id]}</small></button>)}</nav>
  </div>
  <div className="sidebar-bottom">
    <div className="storage-label"><span className="online-dot"/>Локальное хранилище</div>
    <Button className="theme-button" onClick={()=>setState(s=>({...s,theme:s.theme==='dark'?'light':'dark'}))}>{state.theme==='dark'?<Sun size={16}/>:<Moon size={16}/>}<span>{state.theme==='dark'?'Светлая тема':'Тёмная тема'}</span></Button>
  </div>
 </aside>
 <main className="main"><div className="frame">
  <header className="topbar"><div className="breadcrumb"><Button className="square sidebar-toggle" onClick={()=>setCollapsed(v=>!v)} aria-label="Свернуть меню">{collapsed?<PanelLeftOpen size={17}/>:<PanelLeftClose size={17}/>}</Button><Button className="square mobile-menu" onClick={()=>setMobileNav(true)} aria-label="Открыть меню"><Menu size={19}/></Button><span>Focus</span><ChevronRight size={13}/><strong>{current?.name}</strong></div><Button variant="primary" onClick={()=>openNew()}><Plus size={16}/><span>Новая задача</span><kbd>C</kbd></Button></header>
  <div className="titlebar"><div className="page-title"><h1>{current?.name}</h1><span>{filtered.length} {filtered.length===1?'задача':filtered.length>=2&&filtered.length<=4?'задачи':'задач'}</span></div><span className="date">{new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',weekday:'short'}).format(new Date())}</span></div>
  <div className="toolbar"><div className="tabbar">{sections.filter(x=>['all','active','done'].includes(x.id)).map(x=><button className={'tab '+(section===x.id?'current':'')} key={x.id} onClick={()=>navigate(x.id)}>{x.id==='all'?'Все':x.name}</button>)}</div><div className="toolbar-right"><label className="searchbox"><Search size={16}/><input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Поиск" aria-label="Поиск задач"/><kbd>/</kbd></label><label className="select-control"><Filter size={15}/><select aria-label="Фильтр по приоритету" value={priority} onChange={e=>setPriority(e.target.value)}><option value="all">Приоритет</option>{PRIORITIES.map(p=><option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}</select><ChevronDown size={12}/></label><label className="select-control sort-control"><SlidersHorizontal size={15}/><select aria-label="Сортировка" value={sort} onChange={e=>setSort(e.target.value)}><option value="priority">По приоритету</option><option value="new">Сначала новые</option><option value="title">Название</option><option value="date">Срок</option></select><ChevronDown size={12}/></label></div></div>
  {demoCount>0&&<div className="demo-strip"><span>Демонстрационные задачи</span><button onClick={clearDemo}>Удалить примеры</button></div>}
  {!storageOk&&<p className="warning" role="alert">Браузер заблокировал сохранение. Изменения не будут сохранены после перезагрузки.</p>}
  <div className="workspace-body">
   <div className="list-view">
    {STATUSES.map(status=>{const tasks=filtered.filter(t=>t.status===status);return (tasks.length||section==='all')?<section className={'task-group '+status} key={status}>
      <div className="group-heading"><button className="group-toggle" aria-expanded={!folded[status]} onClick={()=>setFolded(f=>({...f,[status]:!f[status]}))}><ChevronDown className={folded[status]?'rotated':''} size={14}/><Status status={status}/><span>{LABELS[status]}</span><small>{tasks.length}</small></button><Button className="square" aria-label={'Добавить: '+LABELS[status]} onClick={()=>openNew(status)}><Plus size={16}/></Button></div>
      {!folded[status]&&tasks.map(t=><div key={t.id} className={'task-row '+(selected===t.id?'selected':'')} data-task-id={t.id}>
       <span className="priority-icon"><Priority priority={t.priority}/></span><span className="identifier">{taskCode(t.id)}</span>
       <button className="status-button" title={t.status==='done'?'Вернуть в работу':'Отметить выполненной'} aria-label={(t.status==='done'?'Вернуть в работу: ':'Выполнить: ')+t.title} aria-pressed={t.status==='done'} onClick={()=>setState(s=>toggle(s,t.id))}><Status status={t.status}/></button>
       <button className="task-title" onClick={()=>setSelected(t.id)}>{t.title}</button><div className="task-meta"><Badge project={t.project}/><span className={'due '+(t.due&&t.due<today()&&t.status!=='done'?'overdue':'')}>{fmtDate(t.due)}</span><Button className="square row-more" title="Открыть задачу" aria-label={'Детали: '+t.title} onClick={()=>setSelected(t.id)}><MoreHorizontal size={17}/></Button></div>
      </div>)}
      {!folded[status]&&tasks.length===0&&<button className="empty-group" onClick={()=>openNew(status)}><Plus size={15}/>Добавить задачу</button>}
    </section>:null})}
    {!filtered.length&&section!=='all'&&<div className="empty"><Inbox size={29} strokeWidth={1.4}/><h2>Здесь пока нет задач</h2><p>{query?'Измените поисковый запрос.':'Создайте задачу или переключите представление.'}</p><Button variant="outline" onClick={()=>openNew()}>Создать задачу</Button></div>}
   </div>
   {selectedTask&&<TaskPanel key={selectedTask.id} task={selectedTask} close={()=>setSelected(null)} update={(changes)=>setState(s=>update(s,selectedTask.id,changes))} toggle={()=>setState(s=>toggle(s,selectedTask.id))} remove={()=>deleteTask(selectedTask.id)}/>}
  </div>
  <footer className="bottom"><span>{state.tasks.filter(t=>t.status==='done').length} из {state.tasks.length} выполнено</span><span>{storageOk?'Изменения сохранены':'Не сохранено'}</span></footer>
 </div></main>
 {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><form className="modal" onSubmit={onCreate} role="dialog" aria-modal="true" aria-labelledby="modal-heading">
  <header><span id="modal-heading">Новая задача</span><Button type="button" className="square" onClick={()=>setModal(null)} aria-label="Закрыть"><X size={18}/></Button></header>
  <input autoFocus aria-label="Название задачи" placeholder="Название задачи" maxLength={160} value={modal.title} onChange={e=>setModal({...modal,title:e.target.value})} required/>
  <textarea aria-label="Описание" placeholder="Добавьте описание…" value={modal.note} onChange={e=>setModal({...modal,note:e.target.value})} maxLength={5000}/>
  <div className="modal-properties"><Property name="Статус" kind="status" value={modal.status} change={v=>setModal({...modal,status:v})}/><Property name="Приоритет" kind="priority" value={modal.priority} change={v=>setModal({...modal,priority:v})}/><Property name="Проект" kind="project" value={modal.project} change={v=>setModal({...modal,project:v})}/><label className="modal-date"><CalendarDays size={15}/><input type="date" aria-label="Срок" value={modal.due} onChange={e=>setModal({...modal,due:e.target.value})}/></label></div>
  <footer><Button type="button" variant="outline" onClick={()=>setModal(null)}>Отмена</Button><Button type="submit" variant="primary" disabled={!modal.title.trim()}>Создать задачу</Button></footer>
 </form></div>}
 {toast&&<div className="toast" role="status"><Check size={16}/>{toast.text}{toast.undo&&<button onClick={()=>{toast.undo();setToast(null)}}>Отменить</button>}<Button className="square" onClick={()=>setToast(null)} aria-label="Закрыть уведомление"><X size={14}/></Button></div>}
 </div>
}
function Property({name,kind,value,change}){
 const options=kind==='status'?STATUSES.map(x=>[x,LABELS[x]]):kind==='priority'?PRIORITIES.map(x=>[x,PRIORITY_LABELS[x]]):[['','Без проекта'],...PROJECTS.map(p=>[p.id,p.name])];
 return <label className="property-select">{kind==='status'?<Status status={value}/>:kind==='priority'?<Priority priority={value}/>:<Layers size={15}/>}<select value={value} aria-label={name} onChange={e=>change(e.target.value)}>{options.map(([id,text])=><option value={id} key={id}>{text}</option>)}</select><ChevronDown size={12}/></label>
}
function TaskPanel({task,close,update,toggle,remove}){
 const [title,setTitle]=useState(task.title);
 return <aside className="detail" aria-label="Детали задачи">
 <div className="detail-top"><span>{taskCode(task.id)}</span><Button className="square" onClick={close} aria-label="Закрыть детали"><X size={17}/></Button></div>
 <div className="detail-main"><div className="detail-status"><Status status={task.status}/><span>{LABELS[task.status]}</span></div>
 <input className="detail-title" aria-label="Редактировать название" maxLength={160} value={title} onChange={e=>setTitle(e.target.value)} onBlur={()=>{if(title.trim())update({title:title.trim()});else setTitle(task.title)}} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/>
 <textarea aria-label="Описание задачи" placeholder="Добавьте описание…" value={task.note} onChange={e=>update({note:e.target.value})} maxLength={5000}/>
 <div className="detail-properties"><h3>Свойства</h3><div><span>Статус</span><Property name="Статус задачи" kind="status" value={task.status} change={v=>update({status:v})}/></div><div><span>Приоритет</span><Property name="Приоритет задачи" kind="priority" value={task.priority} change={v=>update({priority:v})}/></div><div><span>Проект</span><Property name="Проект задачи" kind="project" value={task.project} change={v=>update({project:v})}/></div><div><span>Срок</span><label className="property-select"><CalendarDays size={15}/><input aria-label="Срок задачи" type="date" value={task.due} onChange={e=>update({due:e.target.value})}/></label></div></div>
 <Button variant="primary" className="complete-task" onClick={toggle}><Check size={16}/>{task.status==='done'?'Вернуть в работу':'Отметить выполненной'}</Button>
 <Button className="delete-task" onClick={remove}><Trash2 size={16}/>Удалить задачу</Button>
 </div>
 </aside>
}
createRoot(document.getElementById('root')).render(<App/>);
