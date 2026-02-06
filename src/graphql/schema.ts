import { gql } from '@apollo/client';

export const typeDefs = gql`
  type Entity {
    id: ID!
    label: String!
    type: String!
  }

  type Connection {
    id: ID!
    source: String!
    target: String!
    label: String
  }

  type Diagram {
    entities: [Entity!]!
    connections: [Connection!]!
  }

  type Query {
    parseDiagram(input: String!): Diagram!
  }
`;
