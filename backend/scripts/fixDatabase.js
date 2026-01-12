const mongoose = require('mongoose');

async function fixDatabaseIssues() {
  try {
    console.log('🔧 Running database fixes...');
    
    const db = mongoose.connection.db;
    
    // 1. Fix tickets collection
    try {
      const collections = await db.listCollections({ name: 'tickets' }).toArray();
      
      if (collections.length > 0) {
        console.log('📊 Found tickets collection, checking indexes...');
        
        // Get current indexes
        const indexes = await db.collection('tickets').indexes();
        
        // Remove any problematic indexes
        for (const index of indexes) {
          const indexName = index.name || Object.keys(index.key)[0];
          
          // Remove any index that includes ticketNumber
          if (index.key.ticketNumber || indexName.includes('ticketNumber')) {
            console.log(`🔧 Removing problematic index: ${indexName}`);
            try {
              await db.collection('tickets').dropIndex(indexName);
              console.log(`✅ Removed index: ${indexName}`);
            } catch (err) {
              if (err.code !== 27) { // Not "Index not found"
                console.log(`⚠️ Could not remove index ${indexName}:`, err.message);
              }
            }
          }
        }
        
        // Remove ticketNumber field from all documents
        const result = await db.collection('tickets').updateMany(
          { ticketNumber: { $exists: true } },
          { $unset: { ticketNumber: "" } }
        );
        
        if (result.modifiedCount > 0) {
          console.log(`✅ Removed ticketNumber from ${result.modifiedCount} documents`);
        }
        
        // Ensure referenceNumber index exists (Mongoose will create it automatically)
        console.log('✅ Tickets collection fixed');
      }
    } catch (error) {
      console.log('⚠️ Error fixing tickets:', error.message);
    }
    
    console.log('✅ Database fixes completed');
  } catch (error) {
    console.error('❌ Database fix error:', error.message);
  }
}

module.exports = fixDatabaseIssues;