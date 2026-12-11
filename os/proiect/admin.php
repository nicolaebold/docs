<?php
declare(strict_types=1);
require __DIR__.'/lib.php';sessionStart();
$error='';$notice='';
function authorized(): bool {return !empty($_SESSION['admin']);}
if($_SERVER['REQUEST_METHOD']==='POST') {
 csrfCheck();$act=(string)($_POST['action']??'');
 if($act==='login') {if(hash_equals((string)$CONFIG['admin_password'],(string)($_POST['password']??'')) && $CONFIG['admin_password']!=='SCHIMBA-MA-CU-O-PAROLA-LUNGA'){session_regenerate_id(true);$_SESSION['admin']=true;} else $error='Parolă incorectă sau neconfigurată.';}
 elseif($act==='logout') {$_SESSION=[];session_destroy();header('Location: admin.php');exit;}
 elseif(!authorized()) $error='Acces neautorizat.';
 else {
 try {
  if($act==='import') {
    if(!isset($_FILES['csv'])||$_FILES['csv']['error']!==UPLOAD_ERR_OK) throw new RuntimeException('Nu a fost încărcat un CSV.');
    $f=fopen($_FILES['csv']['tmp_name'],'rb'); if(!$f) throw new RuntimeException('CSV invalid.');
    $header=fgetcsv($f,0,',','"',''); if($header===false) throw new RuntimeException('CSV gol.');
    $header=array_map(fn($v)=>norm(preg_replace('/^\xEF\xBB\xBF/','',$v)),$header);
    if($header!==['nume','prenume','grupa']) throw new RuntimeException('Antetul trebuie să fie: nume,prenume,grupa (CSV separat prin virgule).');
    $records=[];$keys=[];
    while(($cells=fgetcsv($f,0,',','"',''))!==false) {
      if(count($cells)!==3) throw new RuntimeException('Fiecare rând trebuie să aibă trei coloane.');
      [$last,$first,$group]=array_map('trim',$cells);if($last===''||$first===''||$group==='') continue;
      if(max(mb_strlen($last),mb_strlen($first),mb_strlen($group))>100) throw new RuntimeException('Un câmp depășește 100 de caractere.');
      $key=norm($last).'|'.norm($first).'|'.norm($group);if(isset($keys[$key])) throw new RuntimeException('Înregistrare duplicată în CSV: '.$last.' '.$first.' / '.$group);
      $keys[$key]=true;$records[]=['id'=>bin2hex(random_bytes(12)),'last'=>$last,'first'=>$first,'group'=>$group];
    }
    fclose($f); if(count($records)>1000 || count($records)===0) throw new RuntimeException('Lista trebuie să conțină între 1 și 1000 de studenți.');
    if(count(readJson('reservations'))>0) throw new RuntimeException('Nu se poate înlocui lista după începerea înscrierilor. Ștergeți întâi rezervările individual, dacă este cazul.');
    updateJson('students',fn($old)=>[$records,true]);$notice='Au fost importați '.count($records).' studenți.';
  } elseif($act==='delete') {
    $sid=(string)($_POST['student_id']??'');updateJson('reservations',function($rows)use($sid){return [array_values(array_filter($rows,fn($r)=>$r['student_id']!==$sid)),true];});$notice='Rezervarea a fost anulată.';
  } elseif($act==='export') {
    $students=readJson('students');$map=[];foreach($students as $s)$map[$s['id']]=$s;
    header('Content-Type: text/csv; charset=utf-8');header('Content-Disposition: attachment; filename="inscrieri_so.csv"');
    $out=fopen('php://output','wb');fwrite($out,"\xEF\xBB\xBF");fputcsv($out,['Nume','Prenume','Grupa','SO','Versiune','Editie','Tip','Prezentare','Modificat'],',','"','');
    foreach(readJson('reservations') as $r){$s=$map[$r['student_id']]??['last'=>'?','first'=>'?','group'=>'?'];fputcsv($out,[$s['last'],$s['first'],$s['group'],$r['os'],$r['version'],$r['edition'],$r['type'],$r['date'],$r['updated_at']],',','"','');}exit;
  }
 } catch(Throwable $ex) {$error=$ex->getMessage();}
 }
}
$students=authorized()?readJson('students'):[];$reservations=authorized()?readJson('reservations'):[];$lookup=[];foreach($students as $s)$lookup[$s['id']]=$s;
?><!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Administrare proiect SO</title><link rel="stylesheet" href="style.css"></head><body><main class="wrap"><p><a href="index.php">← Pagina studenților</a></p><h1>Administrare · Proiect SO</h1><?php if($error):?><p class="error"><?=e($error)?></p><?php endif;?><?php if($notice):?><p class="success"><?=e($notice)?></p><?php endif;?>
<?php if(!authorized()):?><section class="panel"><h2>Autentificare profesor</h2><form method="post"><input type="hidden" name="csrf" value="<?=e(csrf())?>"><input type="hidden" name="action" value="login"><label>Parolă<input type="password" name="password" required autocomplete="current-password"></label><button>Conectare</button></form></section>
<?php else:?><form method="post" style="text-align:right"><input type="hidden" name="csrf" value="<?=e(csrf())?>"><input type="hidden" name="action" value="logout"><button class="secondary">Deconectare</button></form>
<section class="panel"><h2>Lista studenților (<?=count($students)?>)</h2><p>Încarcă un fișier CSV UTF-8 cu antetul <code>nume,prenume,grupa</code>. Importul înlocuiește lista anterioară și este permis numai înainte de prima rezervare.</p><form method="post" enctype="multipart/form-data"><input type="hidden" name="csrf" value="<?=e(csrf())?>"><input type="hidden" name="action" value="import"><input type="file" name="csv" accept=".csv,text/csv" required><button>Importă lista</button></form></section>
<section class="panel"><h2>Rezervări (<?=count($reservations)?>)</h2><form method="post"><input type="hidden" name="csrf" value="<?=e(csrf())?>"><input type="hidden" name="action" value="export"><button>Export CSV pentru profesor</button></form><div class="scroll"><table><thead><tr><th>Student</th><th>Grupă</th><th>Temă</th><th>Prezentare</th><th>Modificare</th><th></th></tr></thead><tbody><?php foreach($reservations as $r):$s=$lookup[$r['student_id']]??['last'=>'[necunoscut]','first'=>'','group'=>''];?><tr><td><?=e($s['last'].' '.$s['first'])?></td><td><?=e($s['group'])?></td><td><?=e($r['os'].' '.$r['version'].' '.$r['edition'])?></td><td><?=e($r['date'])?></td><td><?=e($r['updated_at'])?></td><td><form method="post" onsubmit="return confirm('Anulezi rezervarea?')"><input type="hidden" name="csrf" value="<?=e(csrf())?>"><input type="hidden" name="action" value="delete"><input type="hidden" name="student_id" value="<?=e($r['student_id'])?>"><button class="danger">Anulează</button></form></td></tr><?php endforeach;?></tbody></table></div></section>
<section class="panel"><h2>Notă privind identificarea</h2><p>Introducerea numelui și grupei verifică existența în listă, <strong>nu identitatea reală</strong>. Un student ar putea folosi datele unui coleg. Comparați înscrierile cu predarea efectuată în Moodle și corectați situațiile neconforme.</p></section>
<?php endif;?></main></body></html>
