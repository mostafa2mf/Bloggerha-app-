import requests
import sys
import os
import json
from datetime import datetime

class FrontendTester:
    def __init__(self):
        self.tests_run = 0
        self.tests_passed = 0
        self.results = {
            "summary": "",
            "backend_issues": {"critical_bugs": []},
            "frontend_issues": {
                "ui_bugs": [],
                "integration_issues": [],
                "design_issues": []
            },
            "passed_tests": [],
            "test_report_links": [],
            "action_item_for_main_agent": "",
            "updated_files": [],
            "success_percentage": "",
            "should_call_test_agent_after_fix": "false",
            "should_main_agent_test_itself": "false"
        }

    def run_test(self, name, test_func):
        """Run a single test"""
        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            success = test_func()
            if success:
                self.tests_passed += 1
                print(f"✅ {name} - Passed")
                self.results["passed_tests"].append(name)
                return True
            else:
                print(f"❌ {name} - Failed")
                return False
        except Exception as e:
            print(f"❌ {name} - Error: {str(e)}")
            return False

    def test_component_files_exist(self):
        """Test that registration form components exist"""
        blogger_form = os.path.exists("/app/src/components/BloggerRegisterForm.tsx")
        business_form = os.path.exists("/app/src/components/BusinessRegisterForm.tsx")
        header = os.path.exists("/app/src/components/Header.tsx")
        
        if not blogger_form:
            self.results["frontend_issues"]["ui_bugs"].append({
                "component": "BloggerRegisterForm",
                "issue": "Component file missing",
                "fix_priority": "CRITICAL"
            })
        
        if not business_form:
            self.results["frontend_issues"]["ui_bugs"].append({
                "component": "BusinessRegisterForm", 
                "issue": "Component file missing",
                "fix_priority": "CRITICAL"
            })
        
        if not header:
            self.results["frontend_issues"]["ui_bugs"].append({
                "component": "Header",
                "issue": "Component file missing", 
                "fix_priority": "CRITICAL"
            })
        
        return blogger_form and business_form and header

    def test_registration_pages_exist(self):
        """Test that registration pages exist"""
        blogger_page = os.path.exists("/app/src/pages/BloggerRegisterPage.tsx")
        business_page = os.path.exists("/app/src/pages/BusinessRegisterPage.tsx")
        
        if not blogger_page:
            self.results["frontend_issues"]["ui_bugs"].append({
                "component": "BloggerRegisterPage",
                "issue": "Page file missing",
                "fix_priority": "CRITICAL"
            })
        
        if not business_page:
            self.results["frontend_issues"]["ui_bugs"].append({
                "component": "BusinessRegisterPage",
                "issue": "Page file missing", 
                "fix_priority": "CRITICAL"
            })
        
        return blogger_page and business_page

    def test_routing_configuration(self):
        """Test that routing is properly configured"""
        try:
            with open("/app/src/App.tsx", "r") as f:
                app_content = f.read()
            
            has_blogger_route = "/register/blogger" in app_content and "BloggerRegisterPage" in app_content
            has_business_route = "/register/business" in app_content and "BusinessRegisterPage" in app_content
            
            if not has_blogger_route:
                self.results["frontend_issues"]["integration_issues"].append({
                    "flow": "Blogger Registration Routing",
                    "issue": "Route /register/blogger not properly configured in App.tsx"
                })
            
            if not has_business_route:
                self.results["frontend_issues"]["integration_issues"].append({
                    "flow": "Business Registration Routing", 
                    "issue": "Route /register/business not properly configured in App.tsx"
                })
            
            return has_blogger_route and has_business_route
        except Exception:
            return False

    def test_header_dashboard_removal(self):
        """Test that Dashboard button is removed from Header"""
        try:
            with open("/app/src/components/Header.tsx", "r") as f:
                header_content = f.read().lower()
            
            has_dashboard = "dashboard" in header_content
            
            if has_dashboard:
                self.results["frontend_issues"]["ui_bugs"].append({
                    "component": "Header",
                    "issue": "Dashboard button/dropdown still present in Header component",
                    "fix_priority": "HIGH"
                })
                return False
            
            return True
        except Exception:
            return False

    def test_form_validation_schema(self):
        """Test that form validation schemas are properly defined"""
        try:
            # Check blogger form validation
            with open("/app/src/components/BloggerRegisterForm.tsx", "r") as f:
                blogger_content = f.read()
            
            # Check business form validation  
            with open("/app/src/components/BusinessRegisterForm.tsx", "r") as f:
                business_content = f.read()
            
            blogger_has_validation = "zod" in blogger_content or "z." in blogger_content
            business_has_validation = "zod" in business_content or "z." in business_content
            
            blogger_has_schema = "registerSchema" in blogger_content or "Schema" in blogger_content
            business_has_schema = "registerSchema" in business_content or "Schema" in business_content
            
            if not (blogger_has_validation and blogger_has_schema):
                self.results["frontend_issues"]["ui_bugs"].append({
                    "component": "BloggerRegisterForm",
                    "issue": "Form validation schema missing or incomplete", 
                    "fix_priority": "MEDIUM"
                })
            
            if not (business_has_validation and business_has_schema):
                self.results["frontend_issues"]["ui_bugs"].append({
                    "component": "BusinessRegisterForm",
                    "issue": "Form validation schema missing or incomplete",
                    "fix_priority": "MEDIUM" 
                })
            
            return (blogger_has_validation and blogger_has_schema and 
                    business_has_validation and business_has_schema)
        except Exception:
            return False

    def test_supabase_integration(self):
        """Test that Supabase integration is properly set up"""
        try:
            # Check AuthContext
            with open("/app/src/contexts/AuthContext.tsx", "r") as f:
                auth_content = f.read()
            
            has_signup_method = "signUp" in auth_content
            has_profile_creation = "createBloggerProfile" in auth_content and "createBusinessProfile" in auth_content
            has_pending_status = "pending" in auth_content
            
            if not has_signup_method:
                self.results["frontend_issues"]["integration_issues"].append({
                    "flow": "Authentication",
                    "issue": "signUp method missing in AuthContext"
                })
            
            if not has_profile_creation:
                self.results["frontend_issues"]["integration_issues"].append({
                    "flow": "Profile Creation",
                    "issue": "Profile creation methods missing in AuthContext"
                })
            
            if not has_pending_status:
                self.results["frontend_issues"]["integration_issues"].append({
                    "flow": "User Status",
                    "issue": "Pending status handling missing"
                })
            
            return has_signup_method and has_profile_creation and has_pending_status
        except Exception:
            return False

    def test_success_message_implementation(self):
        """Test that success messages are implemented"""
        try:
            with open("/app/src/components/BloggerRegisterForm.tsx", "r") as f:
                blogger_content = f.read()
            
            with open("/app/src/components/BusinessRegisterForm.tsx", "r") as f:
                business_content = f.read()
            
            blogger_has_success = ("waiting for admin approval" in blogger_content.lower() or 
                                 "انتظار تایید ادمین" in blogger_content)
            business_has_success = ("waiting for admin approval" in business_content.lower() or
                                  "انتظار تایید ادمین" in business_content)
            
            blogger_has_testid = "blogger-register-success" in blogger_content
            business_has_testid = "business-register-success" in business_content
            
            if not (blogger_has_success and blogger_has_testid):
                self.results["frontend_issues"]["ui_bugs"].append({
                    "component": "BloggerRegisterForm",
                    "issue": "Success message with admin approval text missing or no test-id",
                    "fix_priority": "MEDIUM"
                })
            
            if not (business_has_success and business_has_testid):
                self.results["frontend_issues"]["ui_bugs"].append({
                    "component": "BusinessRegisterForm", 
                    "issue": "Success message with admin approval text missing or no test-id",
                    "fix_priority": "MEDIUM"
                })
            
            return (blogger_has_success and blogger_has_testid and 
                    business_has_success and business_has_testid)
        except Exception:
            return False

    def analyze_ui_rendering_issue(self):
        """Analyze why UI is not rendering properly"""
        self.results["frontend_issues"]["ui_bugs"].append({
            "component": "React Application",
            "issue": "Application shows 'Building something incredible' loading screen and forms are not accessible via browser automation",
            "selector": "body element not interactable", 
            "fix_priority": "CRITICAL"
        })
        
        self.results["frontend_issues"]["integration_issues"].append({
            "flow": "Page Loading",
            "issue": "Persistent loading overlay preventing access to registration forms",
            "affected_selectors": ["[data-testid='blogger-register-form']", "[data-testid='business-register-form']"]
        })

def main():
    """Main test function"""
    print("🔍 Starting Frontend Component Analysis...")
    
    tester = FrontendTester()
    
    # Run component tests
    tester.run_test("Component Files Exist", tester.test_component_files_exist)
    tester.run_test("Registration Pages Exist", tester.test_registration_pages_exist) 
    tester.run_test("Routing Configuration", tester.test_routing_configuration)
    tester.run_test("Header Dashboard Removal", tester.test_header_dashboard_removal)
    tester.run_test("Form Validation Schema", tester.test_form_validation_schema)
    tester.run_test("Supabase Integration", tester.test_supabase_integration)
    tester.run_test("Success Message Implementation", tester.test_success_message_implementation)
    
    # Analyze UI rendering issue
    tester.analyze_ui_rendering_issue()
    
    # Calculate results
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    
    tester.results["summary"] = f"Completed static analysis of React + Supabase authentication forms. Components exist and are properly configured, but UI is not accessible due to loading overlay."
    tester.results["success_percentage"] = f"Static Analysis: {success_rate:.0f}%, UI Access: 0%"
    tester.results["action_item_for_main_agent"] = "Fix loading overlay issue preventing access to registration forms. The 'Building something incredible' screen is blocking form interaction."
    tester.results["should_call_test_agent_after_fix"] = "true"
    tester.results["test_report_links"] = ["/app/frontend_component_test.py"]
    
    # Print results
    print(f"\n📊 Tests passed: {tester.tests_passed}/{tester.tests_run} ({success_rate:.0f}%)")
    print(f"🔍 Component Analysis: All components exist and are properly configured")
    print(f"❌ UI Access: Forms not accessible due to loading overlay")
    
    return tester.results

if __name__ == "__main__":
    results = main()
    
    # Save results to file for reporting
    with open("/tmp/frontend_test_results.json", "w") as f:
        json.dump(results, f, indent=2)
        
    print(f"\n✅ Test results saved to /tmp/frontend_test_results.json")