## This file contains the configuration for datasets used in the project. Each dataset is represented as a dictionary with its source type, format, and path or database details.

DATASET_MAP = {
    "sales_csv": {
        "source_type": "blob",
        "format": "csv",
        "path": "csv/Sample - Superstore.csv",
    },
    "transactions_json": {
        "source_type": "blob",
        "format": "json",
        "path": "json/mock-transactions.json",
    },
    "userdata_parquet": {
        "source_type": "blob",
        "format": "parquet",
        "path": "parquet/userdata1.parquet",
    },
    "employee_xlsx": {
        "source_type": "blob",
        "format": "xlsx",
        "path": "xlsx/Employee-Management-Sample-Data.xlsx",
    },
    "sales_sql": {
        "source_type": "sql",
        "database": "Northwind",
        "schema": "dbo",
        "table": "Orders",
    },

}