import { gql } from '@shopify/hydrogen'

export const categoryAttributesFragment = gql(`
  fragment categoryAttributes on Product {
    color: metafield(namespace: "shopify", key: "color-pattern") {
      references(first: 10) {
        nodes {
          ... on Metaobject {
            fields {
              key
              value
            }
          }
        }
      }
    }
    size: metafield(namespace: "shopify", key: "size") {
      references(first: 10) {
        nodes {
          ... on Metaobject {
            fields {
              key
              value
            }
          }
        }
      }
    }
  }
`)
