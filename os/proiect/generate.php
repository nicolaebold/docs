<?php
declare(strict_types=1);
require __DIR__.'/lib.php';sessionStart();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {http_response_code(405);exit('Metodă neacceptată.');}
csrfCheck();
$keys=['last'=>'NUME','first'=>'PRENUME','group'=>'GRUPA','os'=>'SISTEM','version'=>'VERSIUNE','edition'=>'EDITIE','type'=>'TIP','date'=>'DATA'];
$data=[];
foreach($keys as $post=>$placeholder){$value=trim((string)($_POST[$post]??''));if(mb_strlen($value,'UTF-8')>100){http_response_code(422);exit('Câmp prea lung.');}$data['{{'.$placeholder.'}}']=$value!==''?$value:'[De completat]';}
$studyYear=(string)($_POST['study_year']??'');
if(!in_array($studyYear,['II','III'],true)){http_response_code(422);exit('Selectați anul de studiu (II sau III).');}
$src=__DIR__.'/templates/Sablon_completabil_proiect_SO_Anul_'.$studyYear.'.docx';
if(!is_file($src)){http_response_code(500);exit('Șablonul nu este disponibil.');}
// Generează DOCX autentic când extensia PHP ZipArchive este disponibilă.
if(class_exists('ZipArchive')){
 $tmp=tempnam(sys_get_temp_dir(),'sodoc');if(!$tmp){http_response_code(500);exit('Eroare temporară.');}
 try {
  if(!copy($src,$tmp))throw new RuntimeException('Nu poate fi copiat șablonul.');
  $zip=new ZipArchive();if($zip->open($tmp)!==true)throw new RuntimeException('Fișier Word invalid.');
  $xml=$zip->getFromName('word/document.xml');if($xml===false)throw new RuntimeException('Conținut Word lipsă.');
  foreach($data as $a=>$b)$xml=str_replace($a,htmlspecialchars($b,ENT_XML1|ENT_QUOTES,'UTF-8'),$xml);
  $zip->addFromString('word/document.xml',$xml);$zip->close();
  header('Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  header('Content-Disposition: attachment; filename="Proiect_SO_sablon_personalizat.docx"');
  header('Content-Length: '.filesize($tmp));readfile($tmp);
 }catch(Throwable $e){error_log($e->getMessage());http_response_code(500);echo 'Generarea DOCX a eșuat.';}
 finally{if(is_file($tmp))unlink($tmp);}exit;
}
// Fallback universal, fără ZipArchive: HTML editabil în Word / LibreOffice.
header('Content-Type: text/html; charset=utf-8');
header('Content-Disposition: attachment; filename="Proiect_SO_sablon_personalizat.html"');
$labels=['last'=>'Nume','first'=>'Prenume','group'=>'Grupa','os'=>'Sistem de operare','version'=>'Versiune','edition'=>'Ediție / Flavor','type'=>'Tip','date'=>'Data prezentării'];
$entries=['<p><b>Anul de studiu:</b> '.e($studyYear).'</p>'];foreach($keys as $k=>$code){$entries[]='<p><b>'.e($labels[$k]).':</b> '.e($data['{{'.$code.'}}']).'</p>';}
$sections=[
'PARTEA I. PREZENTAREA SISTEMULUI DE OPERARE'=>['1. Introducere și evoluție','2. Instalare și configurare','3. Utilizare și aplicații încorporate','4. Facilități și îmbunătățiri față de versiunea anterioară'],
'PARTEA A II-A. ARHITECTURA ȘI MECANISMELE SISTEMULUI DE OPERARE ALES'=>['5. Gestiunea proceselor și planificarea execuției'=>['5.1. Arhitectură, mecanisme și funcționare','5.2. Exemplificarea funcționării','5.3. Simularea gestiunii proceselor și planificării (A1)'],'6. Concurență, sincronizare și situații de impas'=>['6.1. Arhitectură, mecanisme și funcționare','6.2. Exemplificarea funcționării','6.3. Simularea sincronizării și a situațiilor de impas (A2)'],'7. Gestiunea memoriei'=>['7.1. Arhitectură, mecanisme și funcționare','7.2. Exemplificarea funcționării','7.3. Simularea gestiunii memoriei (A3)'],'8. Sisteme de fișiere și gestiunea stocării'=>['8.1. Arhitectură, mecanisme și funcționare','8.2. Exemplificarea funcționării']],
'PARTEA A III-A. UTILIZAREA PRACTICĂ ȘI EVALUAREA SISTEMULUI DE OPERARE'=>['9. Evidența utilizării sistemului de operare ales'=>['9.1. Mediul de testare și modalitatea de acces','9.2. Activități realizate și dovezi de utilizare','9.3. Investigarea proceselor reale din sistemul de operare ales (A4)'],'10. Recomandări personale și concluzii'=>['10.1. Avantaje, dezavantaje și recomandări de utilizare','10.2. Concluzii generale']]];
echo '<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>Proiect SO – șablon personalizat</title><style>body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.5;margin:2.5cm}h1{font-size:16pt}h2{font-family:Arial,sans-serif;font-size:13pt}h3{font-family:Arial,sans-serif;font-size:12pt}p{margin:6pt 0 12pt}.page{page-break-after:always}</style></head><body><div style="text-align:center;font-family:Arial,sans-serif"><b>UNIVERSITATEA NAȚIONALĂ DE ȘTIINȚĂ ȘI TEHNOLOGIE POLITEHNICA BUCUREȘTI</b><p>CENTRUL UNIVERSITAR PITEȘTI</p><p>FACULTATEA DE ȘTIINȚE, EDUCAȚIE FIZICĂ ȘI INFORMATICĂ</p><p>DEPARTAMENTUL MATEMATICĂ-INFORMATICĂ</p><div style="margin:20pt auto;padding:35pt 10pt;border:1pt solid #a7b3c0;width:70%;color:#526b83">[INSERAȚI AICI IMAGINEA / SIGLA]</div></div><h1>PROIECT INDIVIDUAL – SISTEME DE OPERARE</h1><p>Informatică · Anul '.$studyYear.' · 2026–2027</p>'.implode('',$entries).'<div class="page"></div><h1>Cuprins</h1><p>[Actualizați cuprinsul în editorul de documente.]</p><div class="page"></div>';
foreach($sections as $part=>$chapters){echo '<h1>'.e($part).'</h1>';foreach($chapters as $k=>$v){if(is_string($v)){$chapter=$v;$subs=[];}else{$chapter=$k;$subs=$v;}echo '<h2>'.e($chapter).'</h2>';if($subs){foreach($subs as $sub)echo '<h3>'.e($sub).'</h3><p>[Completați analiza proprie, exemplul sau simularea.]</p>';}else echo '<p>[Completați acest capitol.]</p>';}}
echo '<h2>Bibliografie</h2><p>[Minimum trei surse tehnice]</p><h2>Anexe</h2><p>[Cod, capturi și date suplimentare]</p></body></html>';
