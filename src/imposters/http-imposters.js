const settings = require('../config/settings');

const httpImposters = [
    {
        port: settings.httpImposterPort,
        protocol: 'http',
        name: 'HTTP Mock Service',
        stubs: [
            {
                predicates: [{
                    equals: {
                        method: 'GET',
                        path: '/users'
                    }
                }],
                responses: [{
                    is: {
                        statusCode: 200,
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: {
                            users: [
                                { id: 1, name: 'John Doe' },
                                { id: 2, name: 'Jane Smith' }
                            ]
                        }
                    }
                }]
            },
            {
                predicates: [{
                    equals: {
                        method: 'POST',
                        path: '/users'
                    }
                }],
                responses: [{
                    is: {
                        statusCode: 201,
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: {
                            message: 'User created successfully'
                        }
                    }
                }]
            }
        ]
    }
];

module.exports = httpImposters;