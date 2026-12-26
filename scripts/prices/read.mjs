import robotsParser from 'robots-parser';
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));

const agent='BrewChoicePricePilot';
const headers={'User-Agent':agent+'/1.0 (+https://brewchoice.cc/contact/)',accept:'text/html,application/json,text/plain','accept-language':'en-US,en;q=0.5'};
async function get(url) {
  const response=await fetch(url,{headers,redirect:'manual',signal:AbortSignal.timeout(16000)});
  const {status}=response;
  if(!response.ok){await response.body?.cancel();return {status}}
  let bytes=0;
  const decoder=new TextDecoder();
  let body='';
  for await(const chunk of response.body){
    bytes+=chunk.length;
    if(bytes>6000000)throw Error('size limit');
    body+=decoder.decode(chunk,{stream:true});
  }
  return {status,body:body+decoder.decode(),date:response.headers.get('date'),age:response.headers.get('age')};
}

// Check permissions once per host per run. Never follow a redirect to another destination.
export async function openHost(origin){
  const robotURL=new URL('/robots.txt',origin).href;
  let rules,stop,wait=2300;
  try{
    const file=await get(robotURL);
    if(file.status===200&&!/^\s*</.test(file.body)){
      rules=robotsParser(robotURL,file.body);
      wait=Math.max(wait,1000*(rules.getCrawlDelay(agent)||0));
      if(wait>60000)stop='long crawl delay';
    }else if(![404,410].includes(file.status))stop=file.status===200?'robots unavailable (HTML)':'robots HTTP '+file.status;
  }catch(e){stop='robots '+(e.cause?.code||e.name)}
  return {maps:rules?.getSitemaps()||[],async read(url){
    const target=new URL(url);
    if(target.origin!==origin||target.username||target.password)return {error:'outside source'};
    const reason=stop||rules?.isDisallowed(url,agent)&&'robots disallow';
    if(reason)return {error:reason};
    await pause(wait);
    let result;
    try{
      result=await get(url);
      if(result.status!==200)result.error='HTTP '+result.status;
      if([401,403,412,429].includes(result.status))stop='host stopped '+result.status;
    }catch(e){result={error:e.cause?.code||e.name}}
    return {...result,checkedAt:new Date().toISOString()};
  }};
}
export async function collect(listings,consume){
  const queue=Object.values(Object.groupBy(listings,x=>new URL(x.url).origin));
  async function worker(){
    while(queue.length){
      const group=queue.shift();
      const host=await openHost(new URL(group[0].url).origin);
      for(const item of group)await consume(item,await host.read(item.url));
    }
  }
  await Promise.all(Array.from({length:4},worker));
}
