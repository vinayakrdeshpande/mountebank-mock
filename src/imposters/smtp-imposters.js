const settings = require('../config/settings');

const smtpImposters = [
    {
        port: settings.smtpImposterPort,
        protocol: 'smtp',
        name: 'SMTP Mock Service',
        stubs: [
            {
                predicates: [{
                    contains: {
                        to: 'test@example.com'
                    }
                }],
                responses: [{
                    is: {
                        statusCode: 250,
                        data: 'Message accepted'
                    }
                }]
            }
        ]
    }
];

module.exports = smtpImposters;