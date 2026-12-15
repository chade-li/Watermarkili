// Windows 发布版本下隐藏控制台窗口
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    watermarkili_lib::run();
}
