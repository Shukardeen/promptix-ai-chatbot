import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection failed: ${err.message}`);

    if (err.message.includes('querySrv')) {
      console.error(
        'DNS SRV lookup for the MongoDB Atlas cluster failed. This usually means local DNS/network access is blocked or cannot resolve Atlas SRV records.'
      );
      console.error(
        'If needed, switch to the non-SRV Atlas connection string or fix local DNS, firewall, VPN, or internet access.'
      );
    } else if (
      err.message.includes('bad auth') ||
      err.message.includes('Authentication failed')
    ) {
      console.error(
        'MongoDB Atlas rejected the username or password in MONGODB_URI.'
      );
    } else if (
      err.message.includes('ENOTFOUND') ||
      err.message.includes('ECONNREFUSED') ||
      err.message.includes('ETIMEDOUT')
    ) {
      console.error(
        'The app could not reach MongoDB over the network. Check internet access, Atlas network access rules, VPN/firewall settings, and the hostname in MONGODB_URI.'
      );
    }

    process.exit(1);
  }
};

export default connectDB;
