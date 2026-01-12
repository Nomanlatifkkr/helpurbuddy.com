const mongoose = require('mongoose');

async function fixTicketsCollection() {
  try {
    console.log('🔧 Starting tickets collection fix...');
    
    const db = mongoose.connection.db;
    
    // Check if tickets collection exists
    const collections = await db.listCollections({ name: 'tickets' }).toArray();
    
    if (collections.length === 0) {
      console.log('✅ No tickets collection found (fresh database)');
      return;
    }
    
    // Get collection
    const collection = db.collection('tickets');
    
    // Get all indexes
    const indexes = await collection.indexes();
    console.log('📊 Current indexes:', indexes.map(i => i.name));
    
    // Look for and remove ticketNumber index
    const ticketNumberIndex = indexes.find(index => 
      index.name === 'ticketNumber_1' || 
      (index.key && index.key.ticketNumber)
    );
    
    if (ticketNumberIndex) {
      console.log('🔧 Removing ticketNumber index...');
      try {
        await collection.dropIndex(ticketNumberIndex.name);
        console.log('✅ Removed ticketNumber index');
      } catch (err) {
        if (err.code === 27) {
          console.log('✅ Index already removed');
        } else {
          console.log('⚠️ Error removing index:', err.message);
        }
      }
    }
    
    // Remove ticketNumber field from documents
    console.log('🔧 Removing ticketNumber field from documents...');
    const result = await collection.updateMany(
      { ticketNumber: { $exists: true } },
      { $unset: { ticketNumber: "" } }
    );
    
    if (result.modifiedCount > 0) {
      console.log(`✅ Removed ticketNumber from ${result.modifiedCount} documents`);
    }
    
    // Ensure referenceNumber index exists
    const referenceIndex = indexes.find(index => 
      index.name === 'referenceNumber_1' || 
      (index.key && index.key.referenceNumber)
    );
    
    if (!referenceIndex) {
      console.log('🔧 Creating referenceNumber index...');
      await collection.createIndex(
        { referenceNumber: 1 }, 
        { unique: true, sparse: true }
      );
      console.log('✅ Created referenceNumber index');
    }
    
    console.log('✅ Tickets collection fix completed');
  } catch (error) {
    console.error('❌ Error fixing tickets collection:', error.message);
  }
}

module.exports = fixTicketsCollection;