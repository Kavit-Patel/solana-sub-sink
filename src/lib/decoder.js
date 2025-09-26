const protobuf = require('protobufjs');
const path = require('path');

class Decoder {
  constructor() {
    this.root = null;
    this.DatabaseChanges = null;
  }

  async initialize() {
    console.log(' Initializing protobuf decoder...');
    
    try {
      this.root = await protobuf.load(path.join(__dirname, '..', 'proto', 'database.proto'));
      
      this.DatabaseChanges = this.root.lookupType('sf.substreams.sink.database.v1.DatabaseChanges');
      
      console.log(' Decoder initialized');
      return true;
    } catch (error) {
      console.error(' Failed to initialize decoder:', error.message);
      throw error;
    }
  }

  decode(bytes) {
    if (!this.DatabaseChanges) {
      throw new Error('Decoder not initialized');
    }

    try {
      const message = this.DatabaseChanges.decode(bytes);
      
      const object = this.DatabaseChanges.toObject(message, {
        longs: String,
        enums: String,
        bytes: String,
        defaults: true
      });
      
      return object;
    } catch (error) {
      console.error(' Failed to decode message:', error.message);
      throw error;
    }
  }

  processChanges(decodedData) {
    const operations = [];
    
    if (!decodedData.tableChanges) {
      return operations;
    }

    for (const change of decodedData.tableChanges) {
      // console.log("CHANGE in decoder ",change)
      const op = {
        table: change.table,
        pk: change.pk,
        operation: change.operation,
        ordinal: change.ordinal || 0,
        fields: {}
      };

      if (change.fields) {
        for (const field of change.fields) {
          op.fields[field.name] = field.newValue || field.oldValue;
        }
      }

      operations.push(op);
    }

    return operations;
  }
}

module.exports = Decoder;