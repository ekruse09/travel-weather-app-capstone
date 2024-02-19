
// Import Sequelize and define sequelize instance
const { Sequelize, DataTypes } = require('sequelize');

// Initialize Sequelize with SQLite as the database
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: 'database.sqlite3'
});

// Define User model
const User = sequelize.define('User', {
  user_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  first_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  last_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('USER', 'ADMIN'),
    defaultValue: 'USER'
  }
});

// Define Location model
const Location = sequelize.define('Location', {
  location_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  country: {
    type: DataTypes.STRING,
    allowNull: false
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false
  },
  state: {
    type: DataTypes.STRING
  },
  timezone: {
    type: DataTypes.STRING,
    allowNull: false
  }
});

// Define Weather model
const Weather = sequelize.define('Weather', {
  date_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  temperature: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  precipitation_chance: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0,
      max: 100
    }
  },
  uv_index: {
    type: DataTypes.INTEGER,
    allowNull: false,
      validate: {
      min: 1,
      max: 11
    }
  }
});

// Define UserLocation model
const UserLocation = sequelize.define('UserLocation', {});

// Define associations
User.hasMany(UserLocation);
Location.hasMany(UserLocation);
UserLocation.belongsTo(User);
UserLocation.belongsTo(Location);

// Sync models with the database
sequelize.sync()
  .then(() => {
    console.log('Models synced with database');
  })
  .catch(err => {
    console.error('Error syncing models:', err);
  });

// Export models
module.exports = {
  User,
  Location,
  Weather,
  UserLocation
};
