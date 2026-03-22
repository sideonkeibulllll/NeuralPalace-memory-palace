import os
import shutil
import subprocess
import sys

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
ANDROID_DIR = os.path.join(PROJECT_DIR, "android")
DIST_DIR = os.path.join(PROJECT_DIR, "dist")
RELEASE_DIR = os.path.join(PROJECT_DIR, "release")

def build_exe(version_name="full"):
    print("构建 Windows EXE...")
    if os.path.exists(DIST_DIR):
        shutil.rmtree(DIST_DIR)
    subprocess.run(["npm", "run", "build:win"], cwd=PROJECT_DIR, shell=True)
    if os.path.exists(DIST_DIR):
        os.makedirs(RELEASE_DIR, exist_ok=True)
        for f in os.listdir(DIST_DIR):
            if f.endswith(".exe"):
                src = os.path.join(DIST_DIR, f)
                size_mb = os.path.getsize(src) / (1024*1024)
                print(f"EXE: {size_mb:.2f} MB -> {src}")
                name = os.path.splitext(f)[0]
                ext = os.path.splitext(f)[1]
                dst = os.path.join(RELEASE_DIR, f"{name}-{version_name}{ext}")
                shutil.copy(src, dst)
                print(f"已复制到: {dst}")

def ensure_android_platform():
    if not os.path.exists(ANDROID_DIR):
        print("Android 平台不存在，正在添加...")
        subprocess.run(["npx", "cap", "add", "android"], cwd=PROJECT_DIR, shell=True)
        print("Android 平台已添加")

def sync_android():
    print("同步 Android...")
    ensure_android_platform()
    subprocess.run(["npm", "run", "sync:android"], cwd=PROJECT_DIR, shell=True)
    print("Android sync 完成")

def build_apk(version_name="full"):
    print("构建 APK...")
    env = os.environ.copy()
    env["JAVA_HOME"] = r"C:\Program Files\Microsoft\jdk-21.0.10.7-hotspot"
    env["ANDROID_HOME"] = r"C:\Users\tianming\AppData\Local\Android\Sdk"
    env["ANDROID_SDK_ROOT"] = r"C:\Users\tianming\AppData\Local\Android\Sdk"
    gradlew = os.path.join(ANDROID_DIR, "gradlew.bat")
    subprocess.run([gradlew, "clean", "assembleDebug"], cwd=ANDROID_DIR, env=env, shell=True)
    apk_path = os.path.join(ANDROID_DIR, "app", "build", "outputs", "apk", "debug", "app-debug.apk")
    if os.path.exists(apk_path):
        size_mb = os.path.getsize(apk_path) / (1024*1024)
        print(f"APK: {size_mb:.2f} MB -> {apk_path}")
        os.makedirs(RELEASE_DIR, exist_ok=True)
        release_apk = os.path.join(RELEASE_DIR, f"memory-palace-{version_name}.apk")
        shutil.copy(apk_path, release_apk)
        print(f"已复制到: {release_apk}")

def main():
    if len(sys.argv) < 2:
        print("用法:")
        print("  python pack.py all    # 构建 EXE 和 APK")
        print("  python pack.py exe    # 只构建 EXE")
        print("  python pack.py apk    # 只构建 APK")
        return
    cmd = sys.argv[1]
    if cmd == "all":
        print("构建全部...")
        build_exe("full")
        sync_android()
        build_apk("full")
    elif cmd == "exe":
        build_exe("full")
    elif cmd == "apk":
        sync_android()
        build_apk("full")

if __name__ == "__main__":
    main()
