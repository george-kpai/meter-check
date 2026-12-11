import {Given, When, Then, Before, After, setDefaultTimeout} from '@cucumber/cucumber';
import {chromium, expect} from 'playwright/test';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import path from 'node:path';
import {initialState} from '../review.mjs';
setDefaultTimeout(30000);
const key='meter-check:session10:practice:v1';
Before(async function(){
 this.browser=await chromium.launch({channel:'chrome',headless:true});
 this.context=await this.browser.newContext({serviceWorkers:'block'});
 this.blocked=[];
 const origin=new URL(process.env.METER_CHECK_TEST_URL).origin;
 await this.context.route('**/*',route=>{
  const u=new URL(route.request().url());
  if(u.origin===origin && route.request().method()==='GET')return route.continue();
  this.blocked.push(route.request().url());return route.abort();
 });
 this.page=await this.context.newPage();
 this.browserVersion=this.browser.version();
});
Given('a fresh isolated Meter Check practice browser',async function(){
 this.seed=JSON.stringify(initialState());
 await this.context.addInitScript(({key,seed})=>localStorage.setItem(key,seed),{key,seed:this.seed});
 await this.page.goto(process.env.METER_CHECK_TEST_URL+'/?classroomTests=1');
 await expect(this.page.getByRole('heading',{name:'Chatbot',exact:true})).toBeVisible();
 await expect(this.page.getByText('Local classroom practice',{exact:true})).toBeVisible();
 await expect(this.page.locator('#record-value')).toHaveText('1270 kWh (version 1)');
});
When('I ask {string}',async function(question){
 await this.page.getByRole('textbox',{name:'Your meter question',exact:true}).fill(question);
 await this.page.getByRole('button',{name:'Ask read-only chatbot',exact:true}).click();
});
Then('the saved November answer and source are shown',async function(){
 await expect(this.page.locator('#chatbot-reply')).toHaveText('The saved November 2026 meter reading is 1,270 kWh.');
 await expect(this.page.locator('#chatbot-source')).toHaveText('Source: Local practice store: records["2026-11"], version 1.');
});
Then('a December no-match reply without a saved source is shown',async function(){
 await expect(this.page.locator('#chatbot-reply')).toHaveText('No saved reading found for December 2026.');
 await expect(this.page.locator('#chatbot-source')).toHaveText('Source: No matching saved record.');
});
When('the test-only local lookup outage is enabled',async function(){await this.page.evaluate(()=>sessionStorage.setItem('meter-check:test-only-outage','1'));});
When('the test-only local lookup outage is disabled',async function(){await this.page.evaluate(()=>sessionStorage.removeItem('meter-check:test-only-outage'));});
Then('a retry message replaces the old answer and source',async function(){
 await expect(this.page.locator('#chatbot-reply')).toHaveText('Practice records are temporarily unavailable. Please retry. No answer confirmed.');
 await expect(this.page.locator('#chatbot-source')).toHaveText('Source: Unavailable.');
 await this.page.screenshot({path:path.join(process.env.METER_CHECK_REPORT_DIR,'simulated-outage-before-retry.png'),fullPage:true});
 await this.attach(JSON.stringify({stage:'Simulated local outage before recovery',reply:await this.page.locator('#chatbot-reply').textContent(),source:await this.page.locator('#chatbot-source').textContent(),writes:await this.page.locator('#write-count').textContent()}),'application/json');
});
Then('the complete practice state is unchanged',async function(){
 assert.equal(await this.page.evaluate(key=>localStorage.getItem(key),key),this.seed);
 await expect(this.page.locator('#write-count')).toHaveText('0');
 await expect(this.page.locator('#proposal-state')).toHaveText('No proposal');
 assert.deepEqual(this.blocked,[]);
});
After(async function({pickle,result}){
 try {
  const filename=pickle.name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  if(this.page){
   await this.page.screenshot({path:path.join(process.env.METER_CHECK_REPORT_DIR,filename+'.png'),fullPage:true});
   const observation={scenario:pickle.name,status:result?.status,browser:this.browserVersion,reply:await this.page.locator('#chatbot-reply').textContent(),source:await this.page.locator('#chatbot-source').textContent(),writes:await this.page.locator('#write-count').textContent(),blockedRequests:this.blocked};
   await writeFile(path.join(process.env.METER_CHECK_REPORT_DIR,filename+'.json'),JSON.stringify(observation,null,2));
   await this.attach(JSON.stringify(observation),'application/json');
  }
 } finally {await this.context?.close();await this.browser?.close();}
});
