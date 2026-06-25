import http.server
import socketserver
import webbrowser
import threading
import sys
import json
import pandas as pd

PORT = 8000

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    # Disable logging requests to clean up terminal output
    def log_message(self, format, *args):
        pass

    def do_POST(self):
        if self.path == '/add_student':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            try:
                record = json.loads(post_data.decode('utf-8'))
                
                # Extract and validate fields
                hours = int(record['Hours_Study'])
                attendance = int(record['Attendance'])
                marks = int(record['Previous_Marks'])
                assignments = int(record['Assignments_Done'])
                sleep = int(record['Sleep_Hours'])
                result = int(record['Result'])
                
                # Append to dataset.csv
                with open('dataset.csv', 'a', encoding='utf-8') as csv_file:
                    csv_file.write(f"\n{hours},{attendance},{marks},{assignments},{sleep},{result}")
                
                # Regenerate data.js
                df = pd.read_csv('dataset.csv')
                json_str = df.to_json(orient='records')
                with open('data.js', 'w', encoding='utf-8') as f:
                    f.write(f"const studentDataset = {json_str};")
                
                # Send success response
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                response = {"status": "success", "message": "Record successfully added and data.js regenerated."}
                self.wfile.write(json.dumps(response).encode('utf-8'))
            except Exception as e:
                self.send_response(400)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                response = {"status": "error", "message": str(e)}
                self.wfile.write(json.dumps(response).encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()


def run_server():
    handler = CustomHTTPRequestHandler
    # Allow port reuse to avoid 'port in use' errors on quick restarts
    socketserver.TCPServer.allow_reuse_address = True
    
    try:
        with socketserver.TCPServer(("", PORT), handler) as httpd:
            print("="*60)
            print(f"Server successfully started on http://localhost:{PORT}")
            print(f"Serving files from directory: e:/Student_Result_Prediction")
            print("="*60)
            print("Press Ctrl+C to stop the server.")
            
            # Automatically launch the web browser after a short delay to allow socket binding
            def open_browser():
                webbrowser.open(f"http://localhost:{PORT}")
                
            timer = threading.Timer(1.0, open_browser)
            timer.start()
            
            httpd.serve_forever()
    except OSError as e:
        print(f"Error starting server: {e}")
        print(f"Port {PORT} might already be in use. Trying to open in browser anyway...")
        webbrowser.open(f"http://localhost:{PORT}")
    except KeyboardInterrupt:
        print("\nServer shutting down. Goodbye!")
        sys.exit(0)

if __name__ == "__main__":
    run_server()
