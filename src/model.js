export const KEY = 'focus.tasks.v2';
export const PROJECTS = [
  {id:'work',name:'Работа',color:'#8b8cf9'},
  {id:'study',name:'Обучение',color:'#61a9cc'},
  {id:'personal',name:'Личное',color:'#d89f67'}
];
export const STATUSES = ['progress','todo','done'];
export const LABELS = {progress:'В работе',todo:'К выполнению',done:'Выполнено'};
export const PRIORITIES = ['urgent','high','medium','low','no-priority'];
export const PRIORITY_LABELS = {urgent:'Срочно',high:'Высокий',medium:'Средний',low:'Низкий','no-priority':'Без приоритета'};
const day = (offset=0) => {
  const d=new Date(); d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
};
export const today = () => day();
export const demoTasks = () => [
  ['Подготовить структуру главной страницы','work','progress','high',0,'Согласовать основные разделы и порядок блоков.'],
  ['Проверить мобильную адаптацию','work','progress','medium',1,'Проверить меню, форму и отсутствие горизонтальной прокрутки.'],
  ['Разобрать материал по JavaScript','study','progress','medium',1,'Практика: массивы, события и работа с DOM.'],
  ['Обновить портфолио проектов','work','todo','high',2,''],
  ['Подготовить README для репозитория','study','todo','medium',2,''],
  ['Составить личный план на неделю','personal','todo','low',3,''],
  ['Проверить ссылки на демо','work','todo','low',null,''],
  ['Собрать требования к тестовому заданию','study','done','high',-1,''],
  ['Настроить локальное окружение','work','done','medium',-1,''],
  ['Разобрать входящие задачи','personal','done','no-priority',-2,''],
].map(([title,project,status,priority,due,note],i)=>({id:i+1,title,project,status,priority,due:due===null?'':day(due),note,demo:true}));
export function normalize(data) {
  if(!data || !Array.isArray(data.tasks)) return null;
  const seen=new Set();
  const tasks=data.tasks.filter(t => t && Number.isInteger(t.id) && t.id>0 && !seen.has(t.id) && typeof t.title==='string' && t.title.trim() && seen.add(t.id)).map(t=>({
    id:t.id,title:t.title.trim().slice(0,160),project:PROJECTS.some(p=>p.id===t.project)?t.project:'',status:STATUSES.includes(t.status)?t.status:'todo',
    priority:PRIORITIES.includes(t.priority)?t.priority:'no-priority',due:typeof t.due==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(t.due)?t.due:'',note:typeof t.note==='string'?t.note.slice(0,5000):'',demo:t.demo===true
  }));
  return {tasks,nextId:Math.max(Number.isInteger(data.nextId)?data.nextId:1,...tasks.map(t=>t.id+1),1),theme:data.theme==='light'?'light':'dark'};
}
export function load(storage) {
  try {const raw=storage.getItem(KEY); if(raw!==null){const value=normalize(JSON.parse(raw)); if(value)return value;}}
  catch {}
  return {tasks:demoTasks(),nextId:11,theme:'dark'};
}
export function save(storage,data) {try{storage.setItem(KEY,JSON.stringify(data));return true;}catch{return false;}}
export function create(state,form) {
  const title=String(form.title||'').trim().slice(0,160); if(!title)return state;
  const task={id:state.nextId,title,project:form.project||'',status:STATUSES.includes(form.status)?form.status:'todo',priority:PRIORITIES.includes(form.priority)?form.priority:'no-priority',due:form.due||'',note:String(form.note||'').slice(0,5000),demo:false};
  return {...state,tasks:[task,...state.tasks],nextId:state.nextId+1};
}
export function update(state,id,changes){return {...state,tasks:state.tasks.map(t=>t.id===id?{...t,...changes}:t)};}
export function remove(state,id){return {...state,tasks:state.tasks.filter(t=>t.id!==id)}}
export function toggle(state,id){const t=state.tasks.find(t=>t.id===id);return t?update(state,id,{status:t.status==='done'?'todo':'done'}):state}
export function viewTasks(tasks,section,query='',priority='all',sort='priority'){
  const q=query.trim().toLocaleLowerCase('ru');
  const matches=tasks.filter(t=>(section==='all'||section==='active'&&t.status!=='done'||section==='done'&&t.status==='done'||section==='today'&&t.due===today()||section===t.project)
    &&(priority==='all'||t.priority===priority)&&(!q||(t.title+' '+t.note).toLocaleLowerCase('ru').includes(q)));
  return matches.sort((a,b)=>sort==='title'?a.title.localeCompare(b.title,'ru'):sort==='date'?(a.due||'9999').localeCompare(b.due||'9999'):sort==='new'?b.id-a.id:PRIORITIES.indexOf(a.priority)-PRIORITIES.indexOf(b.priority)||b.id-a.id);
}
