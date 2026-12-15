use base64::engine::general_purpose::STANDARD;
use base64::Engine as _;

/// 把前端导出的图片数据写入用户通过系统对话框选择的路径。
///
/// 前端以 base64 字符串传输数据，避免把大体积二进制塞进 JSON 数字数组；
/// 命令参数在 JS 侧使用驼峰命名：{ path, dataBase64 }。
#[tauri::command]
fn save_image_file(path: String, data_base64: String) -> Result<(), String> {
    if path.trim().is_empty() {
        return Err("保存路径不能为空".to_string());
    }

    let bytes = STANDARD
        .decode(data_base64.as_bytes())
        .map_err(|error| format!("图片数据解码失败：{error}"))?;

    std::fs::write(&path, bytes).map_err(|error| format!("写入文件失败：{error}"))?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![save_image_file])
        .run(tauri::generate_context!())
        .expect("Watermarkili 启动失败");
}
