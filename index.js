'use strict';

const path = require('path');

exports.name = 'inf-white-label';

exports.register = async function (server) {

    // Bundle the plugin's client assets (public/config.js + styles) into the
    // AngularJS client. This is the modern equivalent of the old
    // `server.injector().inject(server.bundle('white-label').scan(...))` —
    // client asset bundling moved behind the clientManager indirection.
    server.client('angularjs').injector('ui').inject(client => client.bundle('white-label').scan(__dirname, 'public'));

    // The plugin's own asset namespace; assets/login.html references
    // /assets/white-label/images/logo-banner.svg from here.
    server.route({
        method: 'GET',
        path: '/assets/white-label/images/{path*}',
        options: {
            auth: false,
            handler: {
                directory: {
                    path: path.resolve(__dirname, './public/images'),
                    listing: false,
                    index: false
                }
            }
        }
    });

    // The core client registers GET /login.html itself and hapi does not allow
    // a duplicate route. (The hapi-16 version of this plugin dodged that by
    // registering on a separate `content` connection — connections no longer
    // exist.) So the login-page override is an onRequest rewrite onto a
    // plugin-owned path instead of a competing route.
    server.route({
        method: 'GET',
        path: '/assets/white-label/login.html',
        options: {
            auth: false,
            handler: { file: { path: path.resolve(__dirname, 'assets/login.html'), confine: __dirname } }
        }
    });
    server.ext('onRequest', (req, h) => {
        if (req.method === 'get' && req.path === '/login.html') {
            req.setUrl('/assets/white-label/login.html');
        }
        return h.continue;
    });

    // More-specific paths win over the core /images/{path*} directory route,
    // so these two override the stock logo + favicon without any conflict.
    server.route({
        method: 'GET',
        path: '/images/informer.svg',
        options: {
            auth: false,
            handler: { file: { path: path.resolve(__dirname, 'public/images/logo.svg'), confine: __dirname } }
        }
    });

    // Override Informer's favicon directory
    // Use https://realfavicongenerator.net/ to create a favicon directory with your logo
    server.route({
        method: 'GET',
        path: '/images/favicon/{path*}',
        options: {
            auth: false,
            handler: {
                directory: {
                    path: path.resolve(__dirname, './public/images/favicon'),
                    listing: false,
                    index: false
                }
            }
        }
    });
};
