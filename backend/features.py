import pandas as pd


def clean(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["TotalCharges"] = pd.to_numeric(
        df["TotalCharges"].astype(str).str.strip(), errors="coerce"
    ).fillna(0)
    df["SeniorCitizen"] = df["SeniorCitizen"].astype(int)
    return df


def encode(df: pd.DataFrame, columns=None) -> pd.DataFrame:
    df = clean(df)
    df = df.drop(columns=[c for c in ["customerID", "Churn"] if c in df.columns])
    X = pd.get_dummies(df)
    if columns is not None:
        X = X.reindex(columns=columns, fill_value=0)
    return X.astype(float)