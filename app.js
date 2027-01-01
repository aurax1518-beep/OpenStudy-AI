const toggle=document.querySelector('#lang');let lang='fr';toggle.addEventListener('click',()=>{lang=lang==='fr'?'en':'fr';document.documentElement.lang=lang;document.querySelectorAll('[data-fr]').forEach(el=>el.innerHTML=el.dataset[lang]);toggle.textContent=lang==='fr'?'English':'Français';document.querySelector('#notes').placeholder=lang==='fr'?'Écris tes notes ici...':'Write your notes here...';render()});
const checks=[...document.querySelectorAll('input[type=checkbox]')];function update(){let n=checks.filter(x=>x.checked).length;document.querySelector('#progress').textContent=lang==='fr'?n+' / 3 terminées':n+' / 3 completed'}checks.forEach(x=>x.addEventListener('change',update));update();
const notes=document.querySelector('#notes');try{notes.value=localStorage.getItem('osa-notes')||''}catch{}notes.addEventListener('input',()=>{try{localStorage.setItem('osa-notes',notes.value);document.querySelector('#saved').textContent=lang==='fr'?'Enregistré':'Saved'}catch{}});document.querySelector('#clear').addEventListener('click',()=>{notes.value='';try{localStorage.removeItem('osa-notes')}catch{}});
const cards=[{q:'Qu’est-ce que le rappel actif ?',a:'Essayer de retrouver une information de mémoire, sans regarder ses notes.',qe:'What is active recall?',ae:'Trying to remember information without looking at your notes.'},{q:'Qu’est-ce que la répétition espacée ?',a:'Réviser une information à plusieurs reprises en espaçant progressivement les séances.',qe:'What is spaced repetition?',ae:'Reviewing information at gradually increasing intervals.'},{q:'Quel est un bon objectif d’étude ?',a:'Une tâche précise, réaliste et facile à vérifier.',qe:'What makes a good study goal?',ae:'A specific, realistic task you can check off.'}];let index=0,revealed=false;function render(){let c=cards[index];document.querySelector('#side').textContent=revealed?(lang==='fr'?'RÉPONSE':'ANSWER'):(lang==='fr'?'QUESTION':'QUESTION');document.querySelector('#question').textContent=revealed?(lang==='fr'?c.a:c.ae):(lang==='fr'?c.q:c.qe);document.querySelector('#hint').textContent=revealed?(lang==='fr'?'Clique pour revoir la question':'Click to see the question'):(lang==='fr'?'Clique pour voir la réponse':'Click to reveal the answer');document.querySelector('#counter').textContent=(index+1)+' / '+cards.length}document.querySelector('#card').addEventListener('click',()=>{revealed=!revealed;render()});document.querySelector('#next').addEventListener('click',()=>{index=(index+1)%cards.length;revealed=false;render()});document.querySelector('#prev').addEventListener('click',()=>{index=(index-1+cards.length)%cards.length;revealed=false;render()});render();
/* User-created flashcards */
const newQ=document.querySelector('#newQ'),newA=document.querySelector('#newA');
document.querySelector('#addCard').addEventListener('click',()=>{const q=newQ.value.trim(),a=newA.value.trim(),status=document.querySelector('#cardStatus');if(!q||!a){status.textContent='Écris une question et une réponse.';return}cards.push({q,a});newQ.value='';newA.value='';index=cards.length-1;revealed=false;render();status.textContent='Carte ajoutée !'});
/* Interactive practice quiz */
let quizzes=[{q:'Quelle méthode consiste à retrouver une réponse sans regarder ses notes ?',choices:['La relecture passive','Le rappel actif','Le surlignage'],correct:1}];let quizIndex=0,quizAnswered=false;
function renderQuiz(){const item=quizzes[quizIndex],choices=document.querySelector('#quizChoices');document.querySelector('#quizQuestion').textContent=item.q;choices.innerHTML='';item.choices.forEach((choice,i)=>{const b=document.createElement('button');b.textContent=choice;b.addEventListener('click',()=>{if(quizAnswered)return;quizAnswered=true;const correct=i===item.correct;document.querySelector('#quizFeedback').textContent=correct?'Bonne réponse !':'Pas tout à fait. La bonne réponse est : '+item.choices[item.correct];[...choices.children].forEach((button,j)=>{button.disabled=true;if(j===item.correct)button.classList.add('correct')});document.querySelector('#nextQuiz').disabled=false});choices.appendChild(b)});document.querySelector('#quizFeedback').textContent='';document.querySelector('#nextQuiz').disabled=true;quizAnswered=false}
document.querySelector('#nextQuiz').addEventListener('click',()=>{quizIndex=(quizIndex+1)%quizzes.length;renderQuiz()});
document.querySelector('#addQuiz').addEventListener('click',()=>{const q=document.querySelector('#customQuestion').value.trim(),choices=[0,1,2].map(i=>document.querySelector('#choice'+i).value.trim()),status=document.querySelector('#customQuizStatus');if(!q||choices.some(x=>!x)){status.textContent='Remplis la question et les trois choix.';return}quizzes.push({q,choices,correct:0});document.querySelector('#customQuestion').value='';[0,1,2].forEach(i=>document.querySelector('#choice'+i).value='');quizIndex=quizzes.length-1;renderQuiz();status.textContent='Question ajoutée ! Le choix 1 est la bonne réponse.'});
renderQuiz();

/* AI endpoint: set this to your deployed Cloudflare Worker URL. This URL is public; never put an API key here. */
const OPENSTUDY_AI_ENDPOINT = '';
async function askOpenStudyAI(question, documentText=''){
 if(!OPENSTUDY_AI_ENDPOINT)throw new Error('Le service IA doit d’abord être configuré. Consulte le fichier README.');
 const response=await fetch(OPENSTUDY_AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,documentText,language:lang})});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.error||'Erreur du service IA.');
 return data.answer||'Aucune réponse reçue.';
}
const askButton=document.querySelector('#askAI');
askButton.addEventListener('click',async()=>{
 const q=document.querySelector('#aiQuestion').value.trim(),status=document.querySelector('#aiStatus'),out=document.querySelector('#aiAnswer');
 if(!q){status.textContent='Écris une question.';return}
 askButton.disabled=true;status.textContent='L’IA prépare une explication…';out.hidden=true;
 try{const answer=await askOpenStudyAI(q);out.textContent=answer;out.hidden=false;status.textContent='Réponse générée.'}
 catch(err){status.textContent=err.message}
 finally{askButton.disabled=false}
});
/* PDF text extraction using PDF.js. The file is processed in this browser. */
const pdfInput=document.querySelector('#pdfFile');
const pdfStatus=document.querySelector('#pdfStatus');
const pdfResults=document.querySelector('#pdfResults');
let extractedPdfText='',pdfPageCount=0;
pdfInput.addEventListener('change',async()=>{
 const file=pdfInput.files&&pdfInput.files[0];pdfResults.hidden=true;extractedPdfText='';if(!file)return;
 if(file.type!=='application/pdf'){pdfStatus.textContent='Choisis un fichier PDF valide.';return}
 if(file.size>20*1024*1024){pdfStatus.textContent='Le fichier est trop volumineux (maximum 20 Mo).';return}
 pdfStatus.textContent='Lecture du PDF en cours…';
 try{
  if(!window.pdfjsLib){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}
  window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const bytes=await file.arrayBuffer(),doc=await window.pdfjsLib.getDocument({data:bytes}).promise;pdfPageCount=doc.numPages;
  const pageTexts=[];
  for(let p=1;p<=doc.numPages;p++){const page=await doc.getPage(p),content=await page.getTextContent();pageTexts.push(content.items.map(x=>x.str).join(' '))}
  extractedPdfText=pageTexts.join('\n\n').trim();
  if(!extractedPdfText){pdfStatus.textContent='Aucun texte détecté. Ce PDF est peut-être un scan ou une image.';return}
  document.querySelector('#pdfName').textContent=file.name;document.querySelector('#pdfPages').textContent=pdfPageCount+' page(s) · '+extractedPdfText.length.toLocaleString()+' caractères extraits';document.querySelector('#pdfText').textContent=extractedPdfText;pdfResults.hidden=false;pdfStatus.textContent='PDF lu avec succès. Le document reste dans ton navigateur.';
 }catch(err){console.error(err);pdfStatus.textContent='Impossible de lire ce PDF. Vérifie que le fichier n’est pas protégé ou endommagé.'}
});
function createStudySheet(text){
 const clean=text.replace(/\s+/g,' ').trim(),sentences=clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[];
 const useful=sentences.map(s=>s.trim()).filter(s=>s.length>45);
 const stop=new Set(('avec dans pour que les des une est sont par sur aux cette cela leur leurs comme mais donc plus très être avoir qui quoi dont alors aussi tout tous elle elles nous vous vous votre après avant entre sans sous cette ces ses son sa du de la le un et ou au en a d il ils').split(' '));
 const words=(clean.toLowerCase().match(/[a-zà-ÿ]{4,}/g)||[]).filter(w=>!stop.has(w));
 const freq={};words.forEach(w=>freq[w]=(freq[w]||0)+1);
 const keywords=Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);
 const ranked=useful.map((s,i)=>({s,i,score:(s.toLowerCase().match(/[a-zà-ÿ]{4,}/g)||[]).reduce((n,w)=>n+(freq[w]||0),0)})).sort((a,b)=>b.score-a.score).slice(0,Math.min(6,useful.length)).sort((a,b)=>a.i-b.i);
 return {keywords,points:ranked.map(x=>x.s),total:sentences.length};
}
document.querySelector('#makeSummary').addEventListener('click',()=>{
 if(!extractedPdfText)return;
 const out=document.querySelector('#summaryOutput');out.innerHTML='';
 const button=document.querySelector('#makeSummary');button.disabled=true;button.textContent='Génération…';
 try{
 const aiAnswer=await askOpenStudyAI('Crée une fiche de révision claire avec les notions essentielles, définitions, formules importantes et 5 questions de révision. N’invente rien et signale les passages ambigus.',extractedPdfText);
 const heading=document.createElement('h4');heading.textContent='Fiche de révision générée par l’IA';out.appendChild(heading);
 const answer=document.createElement('div');answer.textContent=aiAnswer;out.appendChild(answer);
 const copy=document.createElement('button');copy.className='primary';copy.textContent='Copier la fiche';copy.addEventListener('click',()=>navigator.clipboard?.writeText(aiAnswer).then(()=>copy.textContent='Copié !').catch(()=>copy.textContent='Copie non disponible'));out.appendChild(copy);
 }catch(err){out.textContent=err.message}
 finally{button.disabled=false;button.textContent='Créer un résumé avec l’IA'}
 return;
 const result=createStudySheet(extractedPdfText);
 const title=document.createElement('h4');title.textContent='Fiche de révision — points importants';out.appendChild(title);
 const disclaimer=document.createElement('p');disclaimer.className='muted';disclaimer.textContent='Fiche automatique basée sur les phrases et mots fréquents du document. Ce n’est pas un résumé généré par une IA.';out.appendChild(disclaimer);
 if(result.keywords.length){const k=document.createElement('p');k.textContent='Mots-clés : '+result.keywords.join(' · ');out.appendChild(k)}
 const ul=document.createElement('ul');result.points.forEach(point=>{const li=document.createElement('li');li.textContent=point;ul.appendChild(li)});out.appendChild(ul);
 if(!result.points.length){const p=document.createElement('p');p.textContent='Le document contient trop peu de texte exploitable pour créer une fiche.';out.appendChild(p)}
 const copy=document.createElement('button');copy.className='primary';copy.textContent='Copier la fiche';copy.addEventListener('click',()=>{const text=[title.textContent,'Mots-clés : '+result.keywords.join(', '),...result.points.map(x=>'• '+x)].join('\n');navigator.clipboard?.writeText(text).then(()=>{copy.textContent='Copié !'}).catch(()=>{copy.textContent='Copie non disponible dans ce navigateur'})});out.appendChild(copy);
});
