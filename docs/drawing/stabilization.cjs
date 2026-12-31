const config=require(process.cwd()+'/playwright.config.js');
config.use.channel='chromium';
config.use.launchOptions={executablePath:process.env.EXE,args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']};
config.testDir=process.cwd()+'/tests/smoke';
config.outputDir='/tmp/d-smoke-results';
config.webServer.cwd=process.cwd();
module.exports=config;
