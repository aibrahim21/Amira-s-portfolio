// Add a project by copying one record in this list and changing its fields.
const projects=[
{title:'Airline Analysis',cover:'runway.png',image:'airline.jpg',tools:'Power BI · DAX · HTML & CSS',repo:'Airline-Analysis',
question:'How do you compare airlines when 939 passenger reviews have no reliable match?',
finding:'Of 20,815 reviews, we could match 19,876 to an airline. Our team kept all reviews in the overall count and used only matched records for carrier comparisons. Across the full review sample, the recommendation rate was 43.4%.',
role:'In a three-person team, I built the data model and designed all 16 report pages. I wrote the HTML Content measure, tested slicers and tooltips, and helped embed the report in a web portal. The boarding passes below let readers choose a topic before exploring the data.',extra:'menu.jpg',video:'https://lnkd.in/p/eYebmw4e'},
{title:'Student Performance',cover:'student.png',image:'student.png',tools:'Power BI · Figma',repo:'student-performance-dashboard',
question:'How do math, reading and writing scores compare across 1,000 students?',
finding:'Reading had the highest average at 69.17, followed by writing at 68.05 and math at 66.09. The 3.08-point gap between reading and math is a starting point for comparing groups.',
role:'I designed the report layout in Figma and built it in Power BI. Filters for lunch type and test preparation let readers compare the same three measures across groups. These comparisons alone cannot establish what caused a difference.'},
{title:'Sleep & Lifestyle',cover:'sleep.png',image:'sleep.png',tools:'Power BI · Data visualization',repo:'sleep-analysis-dashboard',
question:'How do sleep and stress patterns vary across 11 occupations?',
finding:'Of 374 people in the dataset, 155 had a recorded sleep disorder. That includes 78 records of sleep apnea and 77 of insomnia. The sample describes this group only.',
role:'I built a dashboard that lets readers filter by occupation, gender and BMI category. I included the number of people alongside the averages so readers can check how many observations remain after filtering.'}
]

Object.assign(projects[0],{date:'Nov 2026',summary:'A Power BI dashboard connecting passenger reviews, airline networks and historical safety data.'})
Object.assign(projects[1],{date:'Oct 2026',summary:'Comparing math, reading and writing scores across 1,000 students.'})
Object.assign(projects[2],{date:'Oct 2026',summary:'Exploring sleep quality and stress across 11 occupations.'})
projects.push(
{title:'Retail Sales Performance',image:'sales.png',repo:'sales_dashboard',date:'Oct 2026',tools:'Power BI · DAX',summary:'Retail sales by department, brand and household income.',question:'Which departments account for most of the sales?',finding:'The dashboard shows grocery accounting for roughly half of recorded sales. The income breakdown needs extra care because many transactions have no matching household income category.',role:'I modeled the sales, date, product and household tables and built filters to explore how the sales mix changes across segments.'},
{title:'Library Management System',repo:'Library_project',date:'Apr 2025',tools:'JavaScript · HTML · CSS',summary:'A browser-based book collection with live price and inventory statistics.',question:'How much is a book collection worth?',finding:'The dashboard recalculates the count, total value, average price and highest price when the collection changes.',role:'I built the book and author forms, inline edits and summary calculations in JavaScript.'},
{title:'Telecom Customer Churn',upcoming:true,date:'Project idea',tools:'SQL · Python · Power BI',summary:'A proposed study of customer retention by tenure and contract type.',question:'Which customers leave most often?',finding:'I plan to compare churn rates by contract length and customer tenure, showing each group’s size alongside its rate.',role:'Define churn over a consistent period, check the SQL results in pandas and build a Power BI report that shows where a retention team could investigate first.'})
projects.splice(1,0,{
 title:'Job Pilot',upcoming:true,date:'In development',repo:'Job-Pilot',tools:'Python · Django · JavaScript',
 summary:'A personal workspace for tracking applications, CV versions and interview preparation.',
 question:'Which CV did I send, and when should I follow up?',
 finding:'I started Job Pilot to keep each job description, application date, CV version and next step together. The project is in early development.',
 role:'I plan to track response and interview rates by company and CV version, then add interview preparation based on the job description.'
})
const $=s=>document.querySelector(s),dialog=$('dialog'),detail=$('#detail')
function openDetail(markup){detail.innerHTML=markup;dialog.showModal();dialog.scrollTop=0}
$('#cv').onclick=()=>openDetail($('#resume').innerHTML)
for(const p of projects){
 const b=document.createElement('button')
 b.className='card'
 b.dataset.type=p.upcoming?'Upcoming':'Project'
 b.innerHTML=`<span class="tag">${b.dataset.type}</span><strong>${p.title}</strong><span>${p.summary}</span><small>${p.date}</small>`
 b.onclick=()=>openDetail(`<span class="tag">${p.tools}</span><h2 id="title">${p.title}</h2><h3>${p.question}</h3><p>${p.finding}</p>${p.image?'<a target="_blank" href="'+p.image+'"><img src="'+p.image+'" alt="Open full-size '+p.title+' report"></a>':''}<h3>${p.upcoming?'Proposed approach':'My contribution'}</h3><p>${p.role}</p>${p.extra?'<img src="'+p.extra+'" alt="Boarding pass menu">':''}<div class="links">${p.repo?'<a href="https://github.com/aibrahim21/'+p.repo+'">View on GitHub</a>':'<a href="https://www.linkedin.com/in/amirah1999/">Connect on LinkedIn</a>'}${p.video?'<a href="'+p.video+'">Watch on LinkedIn</a>':''}</div>`)
 $('#grid').append(b)
}
for(const filter of document.querySelectorAll('.filters button'))filter.onclick=()=>{
 for(const f of filter.parentNode.children)f.setAttribute('aria-pressed',f===filter)
 for(const card of $('#grid').children)card.hidden=filter.textContent!=='All'&&filter.textContent!==card.dataset.type
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}

const contact=document.querySelector('#messageForm')
contact.addEventListener('submit',async event=>{
 event.preventDefault()
 const send=contact.querySelector('button'),notice=document.querySelector('#delivery')
 if(send.disabled||contact.elements._honey.value)return
 const body=new FormData(contact)
 for(const key of ['name','email','message']){
   const value=body.get(key).trim()
   if(!value){notice.dataset.error='true';notice.textContent='Please complete all fields.';contact.elements[key].focus();return}
   body.set(key,value)
 }
 send.disabled=true
 send.textContent='Sending…'
 notice.textContent=''
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),25000)
 try{
   const res=await fetch(contact.action.replace('formsubmit.co/','formsubmit.co/ajax/'),{method:'POST',headers:{Accept:'application/json'},body,signal:controller.signal})
   const data=await res.json()
   if(!res.ok||String(data.success)!=='true'||/activat|confirm your email/i.test(data.message||''))throw Error('Unconfirmed')
   notice.dataset.error='false'
   notice.textContent='Thanks! FormSubmit accepted your message.'
   contact.reset()
 }catch{
   notice.dataset.error='true'
   notice.textContent='I couldn’t confirm delivery. Your text is still here. Please copy it and contact me on LinkedIn or by email.'
 }finally{
   clearTimeout(timeout)
   send.disabled=false
   send.textContent='Send message'
 }
})

