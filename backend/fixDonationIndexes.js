require('dotenv').config();
// fixDonationIndexes.js
const mongoose = require('mongoose');

async function fixDonationIndexes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    const db = mongoose.connection.db;
    
    // Drop existing problematic index
    try {
      await db.collection('donations').dropIndex('trackingId_1');
      console.log('✅ Dropped existing trackingId index');
    } catch (err) {
      console.log('Index might not exist or already dropped');
    }
    
    // Update existing documents with null trackingId
    const result = await db.collection('donations').updateMany(
      { trackingId: null },
      [
        {
          $set: {
            trackingId: {
              $concat: [
                "DON",
                { $toString: { $year: "$createdAt" } },
                { $toString: { $month: "$createdAt" } },
                { $toString: { $dayOfMonth: "$createdAt" } },
                { $toString: { $floor: { $multiply: [Math.random(), 9000] } } }
              ]
            }
          }
        }
      ]
    );
    
    console.log(`✅ Updated ${result.modifiedCount} documents with null trackingId`);
    
    // Create new sparse unique index
    await db.collection('donations').createIndex(
      { trackingId: 1 },
      { 
        unique: true,
        sparse: true,
        name: 'trackingId_1'
      }
    );
    
    console.log('✅ Created new sparse unique index on trackingId');
    
    await mongoose.disconnect();
    console.log('✅ Database connection closed');
    
  } catch (error) {
    console.error('❌ Error fixing indexes:', error);
    process.exit(1);
  }
}

fixDonationIndexes();