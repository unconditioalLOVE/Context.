// Context. uses the same Auth project as Margin., but a separate, RLS-protected table.
// This is the public client key, not an admin/service_role secret.
const projectUrl="https://jtubcmxnncbkxeavmjkl.supabase.co",publishableKey="sb_publishable_2ydgcUQhAItIgh5VFEEB3w_aw3XhpRY";
const guestKey='context.guest.v1',cacheKey=id=>'context.account.v1:'+id;
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const uuid=()=>crypto.randomUUID();
const clone=x=>JSON.parse(JSON.stringify(x));
function el(t,v=''){const n=document.createElement(t);n.textContent=v;return n}
function btn(t,fn,cls=''){const b=el('button',t);b.type='button';b.className=cls;b.onclick=fn;return b}
export function makeAccount(ui){
 let client=null,user=null,revision=null,dirty=false,busy=false,blocked=false,timer=0,cloudReady=false;
 function status(t){ui.status(t)}
 function localSave(){const target=user?cacheKey(user.id):guestKey;if(!write(target,{...(user?{snapshot:ui.get(),revision,dirty:true}:ui.get())}))status('端末内保存に失敗しました。バックアップしてください。')}
 async function connect(){if(!client){const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');client=createClient(projectUrl,publishableKey,{auth:{storageKey:'context-auth-v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})}return client}
 async function loadUser(u,forceCloud=false){user=u;cloudReady=false;blocked=false;dirty=false;revision=null;ui.label('アカウント');status('接続中…');
  const cache=read(cacheKey(u.id));try{const {data,error}=await client.from('context_data').select('revision,snapshot').eq('owner',u.id).maybeSingle();if(error)throw error;revision=data?.revision||null;cloudReady=true;
   if(!forceCloud&&cache?.dirty&&cache.revision===revision){ui.set(cache.snapshot);dirty=true;status('未同期のデータを復元しました');queue()}
   else if(!forceCloud&&cache?.dirty&&cache.revision!==revision){ui.set(cache.snapshot);dirty=true;blocked=true;status('更新競合：アカウントからバックアップ・解決してください')}
   else{ui.set(data?data.snapshot:null);write(cacheKey(u.id),{snapshot:ui.get(),revision,dirty:false});status('同期済み')}
  }catch(e){ui.set(cache?.snapshot||null);blocked=true;dirty=!!cache?.dirty;status('アカウント接続済み・DB設定または通信の確認が必要');}
 }
 function queue(){clearTimeout(timer);if(!user||!cloudReady||blocked)return;timer=setTimeout(flush,500)}
 function save(){if(!user){if(write(guestKey,ui.get()))status('端末内に保存');else status('端末内保存に失敗');return}dirty=true;localSave();if(!blocked){status('未同期…');queue()}}
 async function flush(){clearTimeout(timer);if(!dirty||!user||!cloudReady||blocked||busy)return;busy=true;const id=user.id,base=revision,rev=uuid(),snapshot=clone(ui.get());dirty=false;status('同期中…');try{let q=client.from('context_data');const {data,error}=base?await q.update({revision:rev,snapshot}).eq('owner',id).eq('revision',base).select('revision').maybeSingle():await q.insert({owner:id,revision:rev,snapshot}).select('revision').single();if(error||!data){dirty=true;blocked=true;status('保存競合・通信エラー：バックアップ可能');localSave();return}revision=data.revision;write(cacheKey(id),{snapshot:ui.get(),revision,dirty});status(dirty?'未同期…':'同期済み')}catch(e){dirty=true;blocked=true;localSave();status('同期失敗：端末内に保管・再試行してください')}finally{busy=false;if(dirty&&!blocked)queue()}}
 async function logout(){if(busy){ui.toast('同期完了までお待ちください');return}if(dirty&&!blocked)await flush();if(dirty&&!confirm('未同期の変更があります。端末に保存してログアウトしますか？'))return;try{await client.auth.signOut({scope:'local'});user=null;revision=null;dirty=false;blocked=false;cloudReady=false;ui.label('ログイン');ui.set(read(guestKey));status('端末内に保存');ui.close()}catch(e){ui.toast('ログアウトに失敗しました')}}
 async function init(){try{await connect();const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session?.user)await loadUser(data.session.user)}catch(e){status('ゲスト保存（ログイン接続未確認）')}}
 async function open(){const b=ui.dialog(user?'アカウント':'ログイン');if(user){b.append(el('p',user.email||'アカウント'));let n=el('p','Context.専用のデータ領域を利用します。Margin.の教材・単語帳とは混ざりません。');n.className='help';b.append(n,btn('バックアップを保存',ui.backup),btn('同期を再試行',async()=>{if(busy)return;await loadUser(user);ui.close()}),btn('クラウドの内容を読み直す',async()=>{if(dirty&&!confirm('未同期の端末データを上書きします。先にバックアップしましたか？'))return;await loadUser(user,true);ui.close()}),btn('ゲストデータを追加',()=>{const g=ui.hydrate(read(guestKey)),s=ui.get();if(!g.docs.length&&!g.cards.length){ui.toast('ゲストデータがありません');return}if(!confirm('ゲストの教材・語彙をアカウントへ追加しますか？ 既存データは残します。'))return;for(const d of g.docs)if(!s.docs.some(x=>x.id===d.id))s.docs.push(d);for(const c of g.cards)if(!s.cards.some(x=>x.word===c.word))s.cards.push(c);save();ui.set(s);ui.close()}),btn('ログアウト',logout,'danger'));return}
 const email=el('input');email.type='email';email.placeholder='メールアドレス';email.autocomplete='email';const pass=el('input');pass.type='password';pass.placeholder='パスワード';pass.autocomplete='current-password';const msg=el('p','Margin.と同じSupabaseアカウントを利用できます。ゲスト教材は自動で混ざりません。');msg.className='help';const err=el('p');err.className='error';b.append(msg,email,pass,err);
 const submit=async register=>{if(!email.value.trim()||!pass.value){err.textContent='メールアドレスとパスワードを入力してください。';return}try{err.textContent='接続中…';await connect();const creds={email:email.value.trim(),password:pass.value};const {data,error}=register?await client.auth.signUp({...creds,options:{emailRedirectTo:location.origin+location.pathname}}):await client.auth.signInWithPassword(creds);if(error)throw error;if(data.session?.user){await loadUser(data.session.user);ui.close();ui.toast('ログインしました')}else err.textContent='確認メールを送信しました。登録を完了してからログインしてください。'}catch(e){err.textContent=e.message||'接続できませんでした。'}};
 b.append(btn('ログイン',()=>submit(false),'primary'),btn('新規登録',()=>submit(true)),btn('ゲストで続ける',ui.close));}
 window.addEventListener('beforeunload',e=>{if(user&&dirty){localSave();e.preventDefault();e.returnValue=''}});window.addEventListener('online',()=>{if(user&&dirty&&!blocked)queue()});return {init,open,save,identity:()=>user?.id||'guest'};
}
