<?php
declare(strict_types=1);
require __DIR__.'/lib.php';sessionStart();
try {
 $action=(string)($_GET['action']??'');
 if($action==='overview' && $_SERVER['REQUEST_METHOD']==='GET') {
    $list=readJson('reservations'); $counts=[];
    foreach($list as $r) { $key=topicKey($r); if(!isset($counts[$key])) $counts[$key]=['os'=>$r['os'],'version'=>$r['version'],'edition'=>$r['edition'],'count'=>0]; $counts[$key]['count']++; }
    jsonOut(['topics'=>array_values($counts),'limit'=>(int)$CONFIG['max_per_topic'],'dates'=>$CONFIG['presentation_dates']]);
 }
 if($action==='register' && $_SERVER['REQUEST_METHOD']==='POST') {
    csrfCheck();
    $last=trim((string)($_POST['last']??''));$first=trim((string)($_POST['first']??''));$group=trim((string)($_POST['group']??''));
    $os=trim((string)($_POST['os']??''));$version=trim((string)($_POST['version']??''));$edition=trim((string)($_POST['edition']??''));$type=trim((string)($_POST['type']??''));$date=trim((string)($_POST['date']??''));
    foreach([$last,$first,$group,$os,$version] as $v) if($v==='' || mb_strlen($v)>100) jsonOut(['error'=>'Completați numele, prenumele, grupa, sistemul și versiunea (maxim 100 de caractere).'],422);
    if(mb_strlen($edition)>100 || mb_strlen($type)>40) jsonOut(['error'=>'Un câmp este prea lung.'],422);
    if($date!==''&&!in_array($date,$CONFIG['presentation_dates'],true)) jsonOut(['error'=>'Data prezentării nu este validă.'],422);
    $students=readJson('students'); $matches=[];
    foreach($students as $s) if(norm($s['last'])===norm($last)&&norm($s['first'])===norm($first)&&norm($s['group'])===norm($group)) $matches[]=$s;
    if(count($matches)!==1) jsonOut(['error'=>'Studentul nu a fost identificat unic în lista profesorului. Verificați numele și grupa sau contactați profesorul.'],422);
    $sid=$matches[0]['id'];$row=['student_id'=>$sid,'os'=>$os,'version'=>$version,'edition'=>$edition,'type'=>$type,'date'=>$date,'updated_at'=>gmdate('c')];
    $response=updateJson('reservations',function(array $rows) use($row,$sid,$CONFIG) {
       foreach($rows as $r) if($r['student_id']===$sid) return [null,['error'=>'Există deja o rezervare pentru acest student. Pentru modificări, contactați profesorul.']];
       $occupied=0;foreach($rows as $r) if(topicKey($r)===topicKey($row)) $occupied++;
       if($occupied >= (int)$CONFIG['max_per_topic']) return [null,['error'=>'Această temă are deja trei înscrieri. Alegeți o altă versiune sau ediție.']];
       $rows[]=$row;return [$rows,['ok'=>true,'message'=>'Tema a fost rezervată.']];
    });
    jsonOut($response,isset($response['error'])?409:200);
 }
 jsonOut(['error'=>'Acțiune necunoscută.'],404);
} catch(Throwable $ex) {error_log($ex->getMessage());jsonOut(['error'=>'Eroare de server. Verificați configurarea sau contactați profesorul.'],500);}
