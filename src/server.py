import argparse
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

import joblib
import pandas as pd

from src.form_schema import EXAMPLE, FIELDS, GROUPS

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'frontend' / 'dist'
MODEL_DIR = ROOT / 'models'
MODEL_NAMES = {
    'gradient_boosting': 'Gradient Boosting',
    'logistic_regression': 'Logistic Regression',
    'random_forest': 'Random Forest',
    'k_nearest_neighbors': 'K-Nearest Neighbors',
    'naive_bayes': 'Naive Bayes',
}
BEST_MODEL = 'gradient_boosting'
MAX_BODY_BYTES = 16_384
MAX_SAFE_INTEGER = 2**53 - 1
DM_TO_IDR = 15169

def validate_application(payload):
    if not isinstance(payload, dict) or payload.keys() != FIELDS.keys():
        raise ValueError('Provide all 20 predictor fields.')
    for key, field in FIELDS.items():
        value = payload[key]
        if 'options' in field:
            if not any(value == option['value'] for option in field['options']):
                raise ValueError(f"Select a valid option for {field['label']}.")
        elif type(value) is not int or not 1 <= value <= MAX_SAFE_INTEGER:
            raise ValueError(f"Enter a positive whole number for {field['label']}.")
    model_payload = payload.copy()
    model_payload['amount'] = payload['amount'] / DM_TO_IDR

    print(
        f"Currency conversion: Rp{payload['amount']:,} "
        f"-> {model_payload['amount']:.2f} DM",
        flush=True,
    )

    return pd.DataFrame([model_payload], columns=list(FIELDS))

def predict(models, application):
    results = []
    for key, artifact in models.items():
        pipeline = artifact['pipeline']
        threshold = artifact['threshold']
        bad_column = list(pipeline.classes_).index(0)
        probability = float(pipeline.predict_proba(application)[0, bad_column])
        if threshold is None:
            bad_risk = pipeline.predict(application)[0] == 0
        else:
            bad_risk = probability >= threshold
        results.append({
            'id': key,
            'risk': 'bad' if bad_risk else 'good',
            'bad_probability': probability,
        })
    return results


class RequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, models, **kwargs):
        self.models = models
        super().__init__(*args, directory=str(DIST), **kwargs)

    def send_json(self, status, payload):
        body = json.dumps(payload, allow_nan=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/api/schema':
            self.send_json(200, {
                'groups': GROUPS,
                'example': EXAMPLE,
                'models': [{'id': key, 'name': name} for key, name in MODEL_NAMES.items()],
                'best_model': BEST_MODEL,
            })
        elif path == '/' and not (DIST / 'index.html').is_file():
            self.send_error(503, 'Build the React frontend or start its Vite dev server.')
        else:
            super().do_GET()

    def do_POST(self):
        if urlsplit(self.path).path != '/api/predict':
            self.send_json(404, {'error': 'Endpoint not found.'})
            return
        if self.headers.get_content_type() != 'application/json':
            self.send_json(415, {'error': 'Send the application as JSON.'})
            return
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= MAX_BODY_BYTES:
                raise ValueError('Send an application body of up to 16 KB.')
            application = validate_application(json.loads(self.rfile.read(size)))
        except (json.JSONDecodeError, UnicodeError):
            self.send_json(400, {'error': 'The request body must contain valid JSON.'})
            return
        except ValueError as error:
            self.send_json(400, {'error': str(error)})
            return

        try:
            results = predict(self.models, application)
        except Exception as error:
            self.log_error('Prediction failed: %s', type(error).__name__)
            self.send_json(500, {'error': 'The models could not calculate a prediction.'})
            return
        self.send_json(200, {'predictions': results})


def main():
    parser = argparse.ArgumentParser(description='Serve the local credit risk app.')
    parser.add_argument('--port', type=int, default=8000)
    args = parser.parse_args()
    try:
        models = {key: joblib.load(MODEL_DIR / f'{key}.joblib') for key in MODEL_NAMES}
    except FileNotFoundError as error:
        notebook = Path(error.filename).with_suffix('.ipynb').name
        parser.exit(1, f'Missing model {error.filename}. Run training/{notebook} to export it.\n')
    handler = partial(RequestHandler, models=models)
    with ThreadingHTTPServer(('127.0.0.1', args.port), handler) as server:
        print(f'Credit risk app running at http://127.0.0.1:{server.server_port}', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
