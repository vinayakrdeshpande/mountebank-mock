module.exports = {
    mountebankPort: 2525,
    httpImposterPort: 4545,
    smtpImposterPort: 4546,
    projectUrls: {
        project1: {
            baseUrl: 'http://api.project1.com',
            endpoints: {
                users: '/users',
                products: '/products'
            }
        },
        project2: {
            baseUrl: 'http://api.project2.com',
            endpoints: {
                orders: '/orders',
                customers: '/customers'
            }
        }
    }
};