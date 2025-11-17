module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
      },
      address: {
        type: DataTypes.STRING,
      },
      passwordHash: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'password_hash'
      },
      role: {
        type: DataTypes.ENUM("admin", "normal", "store_owner"),
        defaultValue: "normal",
      },
    },
    {
      tableName: "users",
      underscored: true,
    }
  );

  // 🔥 Correct password check function
  User.prototype.verifyPassword = function (password) {
    const bcrypt = require("bcrypt");
    return bcrypt.compare(password, this.passwordHash);
  };

  return User;
};
