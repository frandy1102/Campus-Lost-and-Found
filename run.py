from app import create_app
from flask import redirect

app = create_app()

@app.route("/")
def index():
    return redirect("/static/index.html")

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)