import { gql } from '@shopify/hydrogen'

import { productFragment } from '../fragments/product'
import { seoFragment } from '../fragments/seo'

const collectionFragment = gql(
  `
  fragment collection on Collection {
    id
    handle
    title
    description
    seo {
      ...seo
    }
    updatedAt
  }
`,
  [seoFragment],
)

export const getCollectionQuery = gql(
  `
  query getCollection($handle: String!) {
    collection(handle: $handle) {
      ...collection
    }
  }
`,
  [collectionFragment],
)

export const getCollectionsQuery = gql(
  `
  query getCollections($after: String) {
    collections(after: $after, first: 250, sortKey: TITLE) {
      edges {
        node {
          ...collection
        }
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`,
  [collectionFragment],
)

export const getCollectionProductsQuery = gql(
  `
  query getCollectionProducts(
    $after: String
    $handle: String!
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
  ) {
    collection(handle: $handle) {
      products(after: $after, sortKey: $sortKey, reverse: $reverse, first: 250) {
        edges {
          node {
            ...product
          }
        }
        pageInfo {
          endCursor
          hasNextPage
        }
      }
    }
  }
`,
  [productFragment],
)
