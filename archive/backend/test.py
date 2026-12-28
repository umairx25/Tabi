from dotenv import load_dotenv
import os

load_dotenv()

val = os.getenv("R2_PRESIGN_TTL_SECONDS")

print(val)