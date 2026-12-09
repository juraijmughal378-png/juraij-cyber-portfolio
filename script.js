const root=document.documentElement;
const saved=localStorage.getItem('portfolio-theme');
if(saved)root.dataset.theme=saved;
document.getElementById('themeToggle').addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';localStorage.setItem('portfolio-theme',root.dataset.theme);});
const menu=document.getElementById('menuBtn'),nav=document.getElementById('navLinks');
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',open);});
nav.addEventListener('click',()=>nav.classList.remove('open'));
const cards=[...document.querySelectorAll('.project-card')],search=document.getElementById('projectSearch'),empty=document.getElementById('emptyState');let filter='all';
function apply(){const q=search.value.trim().toLowerCase();let visible=0;cards.forEach(c=>{const show=(filter==='all'||c.dataset.category===filter)&&(!q||c.dataset.search.includes(q)||c.textContent.toLowerCase().includes(q));c.hidden=!show;if(show)visible++;});empty.hidden=visible!==0;}
search.addEventListener('input',apply);
document.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;apply();}));
document.getElementById('contactForm').addEventListener('submit',e=>{e.preventDefault();const name=document.getElementById('contactName').value.trim(),email=document.getElementById('contactEmail').value.trim(),msg=document.getElementById('contactMessage').value.trim();const subject=encodeURIComponent('Security project enquiry from '+name);const body=encodeURIComponent(msg+'\n\nFrom: '+name+' <'+email+'>');location.href='mailto:juraijmughal378@gmail.com?subject='+subject+'&body='+body;});
