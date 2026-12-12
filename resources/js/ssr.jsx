import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import ReactDOMServer from 'react-dom/server';
import { route as routeFn } from '../../vendor/tightenco/ziggy';

createServer((page) => {
    const ziggy = page.props.ziggy;
    if (ziggy) {
        globalThis.route = (name, params, absolute) =>
            routeFn(name, params, absolute, {
                ...ziggy,
                location: new URL(ziggy.location),
            });
    }

    return createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        title: (title) => (title ? `${title} | Oltag Digital` : 'Oltag Digital'),
        resolve: (name) => {
            const pages = import.meta.glob('./pages/**/*.tsx', {
                eager: true,
            });
            return pages[`./pages/${name}.tsx`];
        },
        setup: ({ App, props }) => <App {...props} />,
    });
});
