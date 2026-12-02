# Beyond the Birth Rate

I wanted to see how fertility rates changed alongside income, child survival, and female secondary school enrollment, and whether countries followed the same pattern. I made an interactive website where you can explore those trends and compare countries.

The data comes from the World Bank World Development Indicators. I used fertility rate, GDP per person, under-five mortality, and female secondary enrollment. The main charts cover 182 economies from 1990 to 2024. Education uses 2001 to 2023 because more values are missing. The data cleaning and analysis are in [fertility_development_poc.ipynb](notebooks/fertility_development_poc.ipynb).

## Set up and run the website

1. Install Git and Node.js.
2. Clone the project and go into the website folder:

   ```bash
   git clone https://github.com/LinhNguyen2901/beyond-birth-rate.git
   cd beyond-birth-rate/frontend
   ```

3. Install the website packages and start it:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local address printed in the terminal. Press `Ctrl+C` to stop the server.

To make a production build, run `npm run build` inside `frontend`.

## Run the notebook and refresh the website data

The website already includes the prepared data, so this part is only needed if you want to rerun the analysis or update the data.

1. Install Python and open a terminal in the project root (`beyond-birth-rate`).
2. Create a Python environment and install the packages. On Windows PowerShell:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   ```

   On macOS or Linux:

   ```bash
   python3 -m venv .venv
   ./.venv/bin/python -m pip install -r requirements.txt
   ```

3. Open [fertility_development_poc.ipynb](notebooks/fertility_development_poc.ipynb) in VS Code or Jupyter. Select the `.venv` Python environment and run the cells from top to bottom. The notebook uses the saved WDI data by default.
4. From the project root, refresh the JSON files used by the website:

   ```powershell
   .\.venv\Scripts\python.exe backend/export_data.py
   ```

   On macOS or Linux, use `./.venv/bin/python backend/export_data.py` instead.
