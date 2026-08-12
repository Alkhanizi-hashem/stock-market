import os
import tarfile
from datetime import datetime
from pathlib import Path

import pandas as pd


RESOURCE_DIRECTORY = Path(__file__).resolve().parent


def next_market_rate(previous_rate, reference_close, movement):
    lower_bound = reference_close * 0.95
    upper_bound = reference_close * 1.05
    next_rate = previous_rate * (1 + movement)
    return min(max(next_rate, lower_bound), upper_bound)


def load_data(directory_path=None):
    historical_data = {}
    directory = Path(directory_path) if directory_path else RESOURCE_DIRECTORY / "sample-stocks"

    if directory.is_dir():
        for file_path in directory.glob("*.csv"):
            historical_data[file_path.stem] = pd.read_csv(file_path, parse_dates=[0])
        return historical_data

    archive_path = RESOURCE_DIRECTORY / "sample-stocks.zip"
    with tarfile.open(archive_path, "r:gz") as archive:
        for member in archive.getmembers():
            if not member.isfile() or not member.name.endswith(".csv"):
                continue
            file = archive.extractfile(member)
            if file is not None:
                historical_data[Path(member.name).stem] = pd.read_csv(file, parse_dates=[0])
    return historical_data


def get_historical_data(df, start, end, start_time):
    today = datetime.fromtimestamp(start_time).date()
    last_entry = df.sort_values(by="Date").iloc[-1]
    delta_today_last_entry = today - last_entry.Date.date()

    try:
        query_start_dt = datetime.fromisoformat(start)
        query_end_dt = datetime.fromisoformat(end)
        if query_end_dt < query_start_dt:
            raise Exception("end_date must come after start_date")
        if query_end_dt.date() > today:
            query_end_dt = datetime.fromtimestamp(start_time)

        df["datetime"] = df.Date + delta_today_last_entry
        return df.loc[(df.datetime >= query_start_dt) & (df.datetime <= query_end_dt)]
    except Exception as e:
        raise Exception(str(e))


if __name__ == "__main__":

    result = load_data()
    print(f"keys: {result.keys()}")
    now = datetime.now()

    df = result["AE"]
    print(df.info())
