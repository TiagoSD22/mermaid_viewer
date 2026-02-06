import { ApolloProvider } from '@apollo/client';
import { apolloClient } from './graphql/client';
import MermaidViewer from './components/MermaidViewer';
import './App.css';

function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <MermaidViewer />
    </ApolloProvider>
  );
}

export default App;
