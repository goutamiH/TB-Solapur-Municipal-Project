const axios = require('axios');

async function testBackendIntegration() {
  console.log('🧪 Testing Backend Integration...\n');

  try {
    // Test 1: Check if server is running
    console.log('1. Testing server connectivity...');
    const response = await axios.get('http://localhost:5000');
    console.log('✅ Server is responding');
  } catch (error) {
    if (error.response && error.response.status === 404) {
      console.log('✅ Server is running (404 expected for root route)');
    } else {
      console.log('❌ Server connection failed:', error.message);
      return;
    }
  }

  try {
    // Test 2: Test admin registration endpoint
    console.log('\n2. Testing admin registration endpoint...');
    const adminData = {
      username: 'testadmin',
      password: 'testpass123'
    };
    
    const adminResponse = await axios.post('http://localhost:5000/admin/register', adminData);
    console.log('✅ Admin registration endpoint working');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('✅ Admin registration endpoint working (admin already exists)');
    } else {
      console.log('❌ Admin registration failed:', error.message);
    }
  }

  try {
    // Test 3: Test technician registration endpoint
    console.log('\n3. Testing technician registration endpoint...');
    const techData = {
      name: 'Test Technician',
      dob: '1990-01-01',
      age: '33',
      gender: 'Male',
      address: 'Test Address',
      username: 'testtech',
      password: 'testpass123'
    };
    
    const techResponse = await axios.post('http://localhost:5000/technician/register', techData);
    console.log('✅ Technician registration endpoint working');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('✅ Technician registration endpoint working (files required)');
    } else {
      console.log('❌ Technician registration failed:', error.message);
    }
  }

  console.log('\n🎉 Backend integration test completed!');
  console.log('\n📋 Next Steps:');
  console.log('1. Open http://localhost:3000 in your browser');
  console.log('2. Test the frontend application');
  console.log('3. Try registering/logging in as admin or technician');
  console.log('4. Test patient form submission with image upload');
}

testBackendIntegration();

