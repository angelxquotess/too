#!/usr/bin/env python3
"""
Backend API Test for Toothless Discord Bot Dashboard
Tests the Express API endpoints integrated into the Discord bot.
"""

import requests
import sys
import json
from datetime import datetime

class ToothlessAPITester:
    def __init__(self, base_url="http://localhost:3001"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, check_response_content=None):
        """Run a single API test"""
        url = f"{self.base_url}{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            print(f"   Status Code: {response.status_code}")
            
            success = response.status_code == expected_status
            response_data = {}
            
            try:
                response_data = response.json()
                print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
            except:
                print(f"   Response (text): {response.text[:100]}...")

            # Additional content checks
            if success and check_response_content:
                success = check_response_content(response_data)

            if success:
                self.tests_passed += 1
                print(f"✅ PASSED - {name}")
            else:
                print(f"❌ FAILED - {name}")
                print(f"   Expected status: {expected_status}, got: {response.status_code}")

            self.results.append({
                'test': name,
                'success': success,
                'status_code': response.status_code,
                'expected_status': expected_status,
                'response_data': response_data
            })

            return success, response_data

        except requests.exceptions.ConnectionError:
            print(f"❌ FAILED - {name}: Connection refused - API server not running?")
            self.results.append({
                'test': name,
                'success': False,
                'error': 'Connection refused - API server not running?'
            })
            return False, {}
        except requests.exceptions.Timeout:
            print(f"❌ FAILED - {name}: Request timeout")
            self.results.append({
                'test': name,
                'success': False,
                'error': 'Request timeout'
            })
            return False, {}
        except Exception as e:
            print(f"❌ FAILED - {name}: {str(e)}")
            self.results.append({
                'test': name,
                'success': False,
                'error': str(e)
            })
            return False, {}

    def test_bot_info(self):
        """Test bot info endpoint"""
        def check_bot_info(data):
            required_fields = ['name']
            for field in required_fields:
                if field not in data:
                    print(f"   Missing required field: {field}")
                    return False
            print(f"   Bot name: {data.get('name', 'N/A')}")
            print(f"   Guilds: {data.get('guilds', 'N/A')}")
            print(f"   Users: {data.get('users', 'N/A')}")
            return True

        return self.run_test(
            "Bot Info API",
            "GET",
            "/api/bot/info",
            200,
            check_response_content=check_bot_info
        )

    def test_bot_invite(self):
        """Test bot invite URL endpoint"""
        def check_invite(data):
            if 'url' not in data:
                print("   Missing 'url' field in response")
                return False
            if 'discord.com' not in data['url']:
                print(f"   Invalid Discord URL: {data['url']}")
                return False
            print(f"   Invite URL: {data['url']}")
            return True

        return self.run_test(
            "Bot Invite URL API",
            "GET",
            "/api/bot/invite",
            200,
            check_response_content=check_invite
        )

    def test_discord_oauth(self):
        """Test Discord OAuth URL endpoint"""
        def check_oauth(data):
            if 'url' not in data:
                print("   Missing 'url' field in response")
                return False
            if 'discord.com/api/oauth2/authorize' not in data['url']:
                print(f"   Invalid OAuth URL: {data['url']}")
                return False
            print(f"   OAuth URL: {data['url']}")
            return True

        return self.run_test(
            "Discord OAuth URL API",
            "GET",
            "/api/auth/discord",
            200,
            check_response_content=check_oauth
        )

    def test_nonexistent_endpoint(self):
        """Test that non-existent endpoints return 404"""
        return self.run_test(
            "Non-existent endpoint (should 404)",
            "GET",
            "/api/nonexistent",
            404
        )

def main():
    print("="*60)
    print("🐉 TOOTHLESS DISCORD BOT - API TESTING")
    print("="*60)
    
    # Setup tester
    tester = ToothlessAPITester()
    
    # Run core API tests
    print("\n📡 Testing Core API Endpoints...")
    tester.test_bot_info()
    tester.test_bot_invite()
    tester.test_discord_oauth()
    tester.test_nonexistent_endpoint()

    # Print final results
    print("\n" + "="*60)
    print("📊 TEST RESULTS SUMMARY")
    print("="*60)
    print(f"Total Tests: {tester.tests_run}")
    print(f"Passed: {tester.tests_passed}")
    print(f"Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")

    # Print detailed results
    print("\n📋 Detailed Results:")
    for result in tester.results:
        status = "✅ PASS" if result['success'] else "❌ FAIL"
        print(f"  {status} - {result['test']}")
        if not result['success'] and 'error' in result:
            print(f"    Error: {result['error']}")

    print("\n" + "="*60)
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 ALL TESTS PASSED! API is working correctly.")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} TESTS FAILED. Check the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())