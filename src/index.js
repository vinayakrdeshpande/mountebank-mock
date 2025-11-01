const mb = require('mountebank');
const settings = require('./config/settings');
const httpImposters = require('./imposters/http-imposters');
const smtpImposters = require('./imposters/smtp-imposters');

const mbServer = mb.create({
    port: settings.mountebankPort,
    pidfile: './mb.pid',
    logfile: './mb.log',
    protofile: './protofile.json',
    ipWhitelist: ['*']
});

mbServer.then(() => {
    console.log(`Mountebank server is running on port ${settings.mountebankPort}`);
    
    // Create HTTP imposters
    Promise.all(httpImposters.map(imposter => {
        return mb.post('/imposters', imposter);
    })).then(() => {
        console.log('HTTP imposters created successfully');
    });

    // Create SMTP imposters
    Promise.all(smtpImposters.map(imposter => {
        return mb.post('/imposters', imposter);
    })).then(() => {
        console.log('SMTP imposters created successfully');
    });
});