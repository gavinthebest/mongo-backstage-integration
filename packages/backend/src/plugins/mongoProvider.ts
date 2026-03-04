import { EntityProvider, EntityProviderConnection } from '@backstage/plugin-catalog-node';
import { MongoClient } from 'mongodb';
import { ComponentEntity } from '@backstage/catalog-model';

/**
 * MongoEntityProvider: Bridges MongoDB service metadata into the Backstage Catalog.
 */
export class MongoEntityProvider implements EntityProvider {
  private connection?: EntityProviderConnection;
  private readonly client: MongoClient;

  constructor() {
    const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017';
    this.client = new MongoClient(uri);
  }

  getProviderName(): string {
    return 'mongo-entity-provider';
  }

  async connect(connection: EntityProviderConnection): Promise<void> {
    this.connection = connection;
  }

  async run(): Promise<void> {
    if (!this.connection) return;

    try {
      await this.client.connect();
      const db = this.client.db('backstage_db');
      const collection = db.collection('services');
      const docs = await collection.find().toArray();

      const locationRef = 'url:mongodb+backstage-db://mongo-entity-provider';
      // Transform MongoDB documents into Backstage-compliant Entities
      const entities: ComponentEntity[] = docs.map(doc => ({
        apiVersion: 'backstage.io/v1alpha1',
        kind: 'Component',
        metadata: {
          name: doc.name.toLowerCase().replace(/\s+/g, '-'), // Ensure Kebab-case
          description: doc.description,
          annotations: {
            'backstage.io/managed-by-location': locationRef,
            'backstage.io/managed-by-origin-location': locationRef,
            'mongodb.com/origin': 'external-inventory',
          },
        },
        spec: {
          type: 'service',
          lifecycle: doc.lifecycle || 'production',
          owner: doc.owner || 'guest',
        },
      }));

      // Commit the changes to the Backstage Catalog
      await this.connection.applyMutation({
        type: 'full',
        entities: entities.map(entity => ({
          entity,
          locationKey: this.getProviderName(),
        })),
      });
    } catch (error) {
      console.error('Failed to sync MongoDB to Backstage:', error);
    } finally {
      await this.client.close();
    }
  }
}