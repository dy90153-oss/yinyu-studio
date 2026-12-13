'use strict';
const $ = (selector) => document.querySelector(selector);
const L = source => window.YinyuI18n?.t(source) ?? source;
$('#year').textContent = String(new Date().getFullYear());
const menuButton = $('.menu-button');
menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?L('關閉導覽選單'):L('開啟導覽選單'));$('#mobile-nav').hidden=!open; });
$('#mobile-nav').addEventListener('click',event=>{if(event.target.closest('a')){menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label',L('開啟導覽選單'));$('#mobile-nav').hidden=true;}});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('#mobile-nav').hidden){$('#mobile-nav').hidden=true;menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label',L('開啟導覽選單'));menuButton.focus();}});
const minutes = $('#minutes');
const range = $('#minutes-range');
const professionalToggle = $('#professional-toggle');
const inquiryProfessional = $('#inquiry-professional');
let professionalSelected = false;
const money = value => `NT$${value.toLocaleString('en-US',{maximumFractionDigits:2})}`;
function quoteAmounts(count, professional){
  const base=count*15;
  const surcharge=professional?base*30/100:0;
  return {base,surcharge,total:base+surcharge};
}
function updateEstimate(value){
  const valid=Number.isInteger(value)&&value>=1&&value<=600;
  minutes.setAttribute('aria-invalid',String(!valid));
  $('#estimate').dataset.invalid=String(!valid);
  $('#estimate-label').textContent=professionalSelected?L('含專業術語費用試算'):L('基本費用試算');
  $('#estimate-breakdown').hidden=!valid||!professionalSelected;
  if(valid){
    const amounts=quoteAmounts(value,professionalSelected);
    $('#estimate').value=money(amounts.total);
    $('#estimate-breakdown').textContent=`${L('基本')} ${money(amounts.base)} ＋ ${L('專業術語')} ${money(amounts.surcharge)}（30%）`;
    range.value=String(Math.min(value,180));
    $('#inquiry-minutes').value=String(value);
  }else{
    $('#estimate').value=L('請輸入 1–600 分鐘');
  }
}
function setProfessional(selected){
  professionalSelected=selected;
  professionalToggle.setAttribute('aria-pressed',String(selected));
  inquiryProfessional.checked=selected;
  updateEstimate(Number(minutes.value));
}
professionalToggle.addEventListener('click',()=>setProfessional(!professionalSelected));
inquiryProfessional.addEventListener('change',()=>{const count=$('#inquiry-minutes').value;setProfessional(inquiryProfessional.checked);$('#inquiry-minutes').value=count;});
minutes.addEventListener('input',()=>updateEstimate(Number(minutes.value)));
range.addEventListener('input',()=>{minutes.value=range.value;updateEstimate(Number(range.value));});
// One visible, pausable SVG demonstration; the complete output remains readable.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const handoff = $('#sample');
const handoffButton = $('#handoff-motion');
let handoffPaused = false;
let handoffVisible = !('IntersectionObserver' in window);
function syncHandoffMotion(){
  const stopped=handoffPaused||reducedMotion.matches;
  handoff.classList.toggle('motion-stopped',stopped||!handoffVisible||document.hidden);
  handoffButton.setAttribute('aria-pressed',String(stopped));
  handoffButton.setAttribute('aria-label',stopped?L('播放字幕製作動畫'):L('暫停字幕製作動畫'));
  handoffButton.innerHTML=`${stopped?'▶':'Ⅱ'} <span>${L(stopped?'播放':'暫停')}</span>`;
  handoffButton.disabled=reducedMotion.matches;
}
handoffButton.addEventListener('click',()=>{handoffPaused=!handoffPaused;syncHandoffMotion();});
reducedMotion.addEventListener('change',syncHandoffMotion);
document.addEventListener('visibilitychange',syncHandoffMotion);
if('IntersectionObserver' in window){
  const handoffObserver=new IntersectionObserver(entries=>{handoffVisible=entries[0].isIntersecting;syncHandoffMotion();},{threshold:0});
  handoffObserver.observe(handoff);
}
syncHandoffMotion();
// Flow illustrations run only in view, with a pause control and reduced-motion support.
const processSection = $('#process');
const motionButton = $('#process-motion');
let motionPaused = reducedMotion.matches;
let processVisible = true;
function syncProcessMotion(){
  const stopped=motionPaused||reducedMotion.matches;
  processSection.classList.toggle('motion-stopped',stopped||!processVisible||document.hidden);
  motionButton.setAttribute('aria-pressed',String(stopped));
  motionButton.setAttribute('aria-label',stopped?L('播放流程動畫'):L('暫停流程動畫'));
  motionButton.innerHTML=`<span aria-hidden="true">${stopped?'▶':'Ⅱ'}</span> ${stopped?L('播放動畫'):L('暫停動畫')}`;
  motionButton.disabled=reducedMotion.matches;
}
motionButton.addEventListener('click',()=>{motionPaused=!motionPaused;syncProcessMotion();});
reducedMotion.addEventListener('change',syncProcessMotion);
document.addEventListener('visibilitychange',syncProcessMotion);
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{processVisible=entries[0].isIntersecting;syncProcessMotion();},{threshold:.08});
  observer.observe(processSection);
}
syncProcessMotion();
const dialog = $('#inquiry');
let lastFocus = null;
function openInquiry(event){event.preventDefault();lastFocus=event.currentTarget;$('#inquiry-form').hidden=false;$('#inquiry-result').hidden=true;$('#copy-status').textContent='';if(!dialog.open)dialog.showModal();}
document.querySelectorAll('a[href="#inquiry"]').forEach(link=>link.addEventListener('click',openInquiry));
$('.close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{if(lastFocus)lastFocus.focus();});
$('#inquiry-form').addEventListener('submit',event=>{
 event.preventDefault();
 const form=event.currentTarget;
 if(!form.reportValidity())return;
 const data=new FormData(form);
 const topic=String(data.get('topic')).trim();
 if(!topic){$('#topic').setCustomValidity(L('請填寫內容主題'));$('#topic').reportValidity();return;}
 const count=Number(data.get('minutes'));
 const professional=data.has('professional');
 const amounts=quoteAmounts(count,professional);
 const rows=[L('你好，我想詢問繁體中文字幕製作。'),'',
  `${L('內容主題')}: ${topic}`,
  `${L('音檔長度')}: ${count} ${L('分鐘')}`,
  `${L('發言形式')}: ${L('中文單人發言')}`,
  `${L('期望交期')}: ${L(String(data.get('deadline')))}`,
  `${L('交付格式')}: SRT${data.get('txt')?' ＋ '+L('TXT（加購）'):''}`,
  `${L('專業術語')}: ${professional?L('法律／醫療等專業術語（加價 30%）'):L('未選擇')}`,
  `${L('基本費用')}: ${money(amounts.base)}`
 ];
 if(professional)rows.push(`${L('專業術語加價（30%）')}: ${money(amounts.surcharge)}`);
 rows.push(`${L('費用試算合計')}: ${money(amounts.total)}`,L('不含 TXT 加購、簡轉繁及急件費用。'),
  `${L('其他補充')}: ${String(data.get('notes')).trim()||L('無')}`,'',L('請協助確認可承接時段、實際費用與交期，謝謝。'));
 $('#inquiry-text').value=rows.join('\n');form.hidden=true;$('#inquiry-result').hidden=false;$('#copy-inquiry').focus();
});
$('#topic').addEventListener('input',()=>$('#topic').setCustomValidity(''));
$('#copy-inquiry').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#inquiry-text').value);$('#copy-status').textContent=L('已複製！請開啟 LINE 並貼上詢價文字。');}catch{const textarea=$('#inquiry-text');textarea.focus();textarea.select();$('#copy-status').textContent=L('請長按選取文字，或按 Ctrl／⌘ + C 複製。');}});
$('.edit-inquiry').addEventListener('click',()=>{$('#inquiry-result').hidden=true;$('#inquiry-form').hidden=false;$('#topic').focus();});

window.addEventListener('yinyu:languagechange',()=>{
 const inquiryCount=$('#inquiry-minutes').value;
 updateEstimate(Number(minutes.value));
 $('#inquiry-minutes').value=inquiryCount;
 syncHandoffMotion();syncProcessMotion();
 menuButton.setAttribute('aria-label',L(menuButton.getAttribute('aria-expanded')==='true'?'關閉導覽選單':'開啟導覽選單'));
 $('#topic').setCustomValidity('');
});
