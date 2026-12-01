import { useRoutes } from 'react-router-dom';
import routes from './router/Routes';

export default function App() {
    return useRoutes(routes);
}
