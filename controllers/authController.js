const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models');
const User = db.User;

async function register(req, res) {        // register
  try {
    // Step 1: Take the input values from the request body
    const { name, email, password } = req.body;

    // Step 2: Validate
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'name, email, and password are required'
      });
    }

    // Step 3: Check if user already exists
    const existingUser = await User.findOne({ where: { email } });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Step 4: Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Step 5: Create the user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      tier: 'free',
      aiCredits: 10
    });

    // Step 6: Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Step 7: Send response
    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

async function login(req, res) {             //login
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'email and password are required'
      });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}


async function resetPassword(req, res) {  // reset password
  try {
    // Step 1: Take input values
    const { email, newPassword } = req.body;

    // Step 2: Validate
    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'email and newPassword are required'
      });
    }

    // Step 3: Find the user
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Step 4: Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Step 5: Update the password
    user.password = hashedPassword;
    await user.save();

    // Step 6: Send response
    return res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

module.exports = { register, login,resetPassword };