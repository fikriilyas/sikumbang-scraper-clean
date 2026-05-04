import { HomepageData, DetailLokasiData } from '../types'

const DATA_REGEX = /window\.SIKUMBANG_DATA\s*=\s*({.+?});/s

export function parseHomepageData(html: string): HomepageData | null {
  const match = html.match(DATA_REGEX)
  if (!match) return null
  try {
    const raw: any = JSON.parse(match[1])
    return {
      page: raw.page ?? 1,
      maxPage: raw.maxPage ?? 1,
      count: raw.count ?? {},
      listLokasi: (raw.listLokasi ?? []).map((item: any) => ({
        idLokasi: item.idLokasi,
        namaPerumahan: item.namaPerumahan,
        jenisPerumahan: item.jenisPerumahan ?? 'Rumah Tapak',
        jumlahUnit: item.jumlahUnit ?? '0',
        jumlahUnitKomersil: item.jumlahUnitKomersil ?? '0',
        foto: Array.isArray(item.foto) ? item.foto : [],
        wilayah: {
          kodeWilayah: item.wilayah?.kodeWilayah ?? '',
          namaWilayah: item.wilayah?.namaWilayah ?? '',
          provinsi: item.wilayah?.provinsi ?? '',
          kabupaten: item.wilayah?.kabupaten ?? '',
          kecamatan: item.wilayah?.kecamatan ?? '',
          kelurahan: item.wilayah?.kelurahan ?? '',
          kbsni: item.wilayah?.kbsni ?? null,
        },
        pengembang: {
          nama: item.pengembang?.nama ?? '',
          asosiasi: item.pengembang?.asosiasi ?? '',
        },
      })),
    }
  } catch {
    return null
  }
}

export function parseDetailData(html: string): DetailLokasiData | null {
  const match = html.match(DATA_REGEX)
  if (!match) return null
  try {
    const raw: any = JSON.parse(match[1])
    return {
      idLokasi: raw.idLokasi ?? '',
      namaPerumahan: raw.namaPerumahan ?? '',
      jenisPerumahan: raw.jenisPerumahan ?? 0,
      pengembang: {
        id: raw.pengembang?.id,
        nama: raw.pengembang?.nama ?? '',
        asosiasi: raw.pengembang?.asosiasi?.nama ?? null,
        email: raw.pengembang?.email,
        noTelp: raw.pengembang?.noTelp,
        asosiasiObj: raw.pengembang?.asosiasi,
      },
      wilayah: {
        kodeWilayah: raw.wilayah?.kodeWilayah ?? '',
        namaWilayah: raw.wilayah?.namaWilayah ?? '',
        provinsi: raw.wilayah?.provinsi ?? '',
        kabupaten: raw.wilayah?.kabupaten ?? '',
        kecamatan: raw.wilayah?.kecamatan ?? '',
        kelurahan: raw.wilayah?.kelurahan ?? '',
        kbsni: raw.wilayah?.kbsni ?? null,
      },
      kantors: (raw.kantors ?? []).map((k: any) => ({
        idLokasi: raw.idLokasi,
        alamat: k.alamat ?? '',
        nomor: k.nomor ?? '',
        noTelp: k.noTelp ?? '',
        email: k.email ?? '',
        website: k.website ?? '',
      })),
      tipes: (raw.tipes ?? []).map((t: any) => ({
        idLokasi: raw.idLokasi,
        status: t.status ?? '',
        nama: t.nama ?? '',
        harga: t.harga ?? 0,
        luasTanah: t.luasTanah ?? 0,
        luasBangunan: t.luasBangunan ?? 0,
        kamarTidur: t.kamarTidur ?? 0,
        kamarMandi: t.kamarMandi ?? 0,
        fotoTampak: t.fotoTampak ?? null,
        fotoDenah: t.fotoDenah ?? null,
        spesifikasiAtap: t.spesifikasiAtap ?? null,
        spesifikasiDinding: t.spesifikasiDinding ?? null,
        spesifikasiLantai: t.spesifikasiLantai ?? null,
        spesifikasiPondasi: t.spesifikasiPondasi ?? null,
        jumlahLantai: t.jumlahLantai ?? 1,
      })),
      count: {
        idLokasi: raw.idLokasi,
        subsidi: raw.count?.subsidi ?? 0,
        terjual: raw.count?.terjual ?? 0,
        komersil: raw.count?.komersil ?? 0,
        komersilTerjual: raw.count?.komersilTerjual ?? 0,
      },
      foto: {
        fotoGerbang: raw.foto?.fotoGerbang ?? null,
        fotoContoh: raw.foto?.fotoContoh ?? null,
        fotoTengah: raw.foto?.fotoTengah ?? null,
        koordinatFotoGerbang: raw.foto?.koordinatFotoGerbang ?? null,
      },
    }
  } catch {
    return null
  }
}
