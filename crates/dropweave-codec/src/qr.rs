//! QR code generation via the `qrcode` crate.

use qrcode::types::{Color, EcLevel, QrError};
use qrcode::QrCode;

/// Encoded QR matrix (row-major modules, `true` = dark).
#[derive(Debug, Clone)]
pub struct QrMatrix {
    pub size: u32,
    pub version: u32,
    pub modules: Vec<bool>,
}

fn map_ecc(ecc: &str) -> Result<EcLevel, String> {
    match ecc {
        "L" => Ok(EcLevel::L),
        "M" => Ok(EcLevel::M),
        "Q" => Ok(EcLevel::Q),
        "H" => Ok(EcLevel::H),
        _ => Err(format!("Unsupported QR ECC level: {ecc}")),
    }
}

/// Encodes raw bytes into a QR matrix using byte mode.
pub fn encode_qr_bytes(bytes: &[u8], ecc: &str, border: u32) -> Result<QrMatrix, String> {
    let ec_level = map_ecc(ecc)?;

    let code = QrCode::with_error_correction_level(bytes, ec_level).map_err(map_qr_error)?;
    let version = match code.version() {
        qrcode::Version::Normal(v) => v as u32,
        qrcode::Version::Micro(v) => v as u32,
    };

    let colors = code.to_colors();
    let module_count = (colors.len() as f64).sqrt() as usize;

    if module_count * module_count != colors.len() {
        return Err("QR color buffer is not square.".to_string());
    }

    let size = module_count as u32 + border * 2;
    let mut modules = vec![false; (size * size) as usize];

    for row in 0..module_count {
        for col in 0..module_count {
            let dark = colors[row * module_count + col] == Color::Dark;
            let out_row = row as u32 + border;
            let out_col = col as u32 + border;
            modules[(out_row * size + out_col) as usize] = dark;
        }
    }

    Ok(QrMatrix {
        size,
        version,
        modules,
    })
}

fn map_qr_error(error: QrError) -> String {
    match error {
        QrError::DataTooLong => {
            "Could not encode that payload as a QR code. Try a smaller file.".to_string()
        }
        other => format!("QR encode failed: {other}"),
    }
}
