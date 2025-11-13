import { Component } from '@angular/core';
import { OnInit } from '@angular/core';
import { AlbumService } from '../../services/album-service';
import { Album } from '../../models/Album';
import { Input } from '@angular/core';

@Component({
  selector: 'app-table',
  standalone: false,
  templateUrl: './table.html',
  styleUrls: ['./table.css'],
})
export class Table implements OnInit {
  list: Album[] = []
  album: Album = new Album()

  @Input() albumId!: number
  @Input() title!: string
  @Input() url!: string
  @Input() thumbnailUrl!: string

  @Input() albumIdModal!: number
  @Input() titleModal!: string
  @Input() urlModal!: string
  @Input() thumbnailUrlModal!: string

  private originalAlbumIdModal?: number

  constructor(private service: AlbumService) { }

  ngOnInit() {
    this.getAll()
  }

  getAll() {
    this.service.getAll().subscribe((data) => {
      this.list = data
      this.clear()
    }, error => alert("[ERROR] No se han podido cargar los albumes."))
  }

  save() {
    const albumId = this.album.albumId
    const title = (this.album.title ?? '').trim()
    const url = (this.album.url ?? '').trim()
    const thumbnailUrl = (this.album.thumbnailUrl ?? '').trim()

    if (!title || !url || !thumbnailUrl || albumId === null || albumId === undefined) {
      alert('[ERROR] No pueden quedar campos vacíos.')
      return
    }
    if (typeof albumId !== 'number' || Number.isNaN(albumId) || albumId <= 0) {
      alert('[ERROR] El ID debe ser un número positivo.')
      return
    }

    this.albumId = this.album.albumId
    this.title = this.album.title
    this.url = this.album.url
    this.thumbnailUrl = this.album.thumbnailUrl

    const newAlbum: Album = {
      albumId,
      title,
      url,
      thumbnailUrl
    }

    // Intentamos guardar en la API, pero aunque falle
    // agregamos el álbum a la lista local para simular el alta.
    this.service.save(newAlbum).subscribe({
      next: () => {
        this.list = [...this.list, newAlbum]
        this.clear()
      },
      error: () => {
        alert('[AVISO] No se pudo guardar en la API, pero se agregó localmente.')
        this.list = [...this.list, newAlbum]
        this.clear()
      }
    })
  }

  delete(id: number) {
    this.service.delete(id).subscribe(() => {
      this.list = this.list.filter(album => album.albumId !== id)
      this.clear()
    }, error => alert("[ERROR] No se pudo eliminar el album."))
  }

  view(a: Album) {
    this.originalAlbumIdModal = a.albumId
    this.albumIdModal = a.albumId
    this.titleModal = a.title
    this.urlModal = a.url
    this.thumbnailUrlModal = a.thumbnailUrl
  }

  edit() {
    const albumId = Number(this.albumIdModal)
    const title = (this.titleModal ?? '').trim()
    const url = (this.urlModal ?? '').trim()
    const thumbnailUrl = (this.thumbnailUrlModal ?? '').trim()

    if (!title || !url || !thumbnailUrl || albumId === null || albumId === undefined) {
      alert('[ERROR] No pueden quedar campos vacíos.')
      return
    }
    if (typeof albumId !== 'number' || Number.isNaN(albumId) || albumId <= 0) {
      alert('[ERROR] El ID debe ser un número positivo.')
      return
    }

    const updated: Album = {
      albumId,
      title,
      url,
      thumbnailUrl
    }

    const originalId = this.originalAlbumIdModal ?? albumId

    // Intentamos modificar en la API, pero aunque falle
    // actualizamos la lista local para simular la edición.
    this.service.update(updated).subscribe({
      next: () => {
        const index = this.list.findIndex(album => album.albumId === originalId)
        if (index !== -1) {
          this.list[index] = updated
        }
        this.cancelView()
      },
      error: () => {
        alert('[AVISO] No se pudo modificar en la API, pero se modificó localmente.')
        const index = this.list.findIndex(album => album.albumId === originalId)
        if (index !== -1) {
          this.list[index] = updated
        }
        this.cancelView()
      }
    })
  }

  cancelView(): void {
    this.originalAlbumIdModal = undefined
    this.albumIdModal = undefined as any
    this.titleModal = ''
    this.urlModal = ''
    this.thumbnailUrlModal = ''
  }

  clear(): void {
    this.album = new Album()

    this.albumId = undefined as any
    this.title = ''
    this.url = ''
    this.thumbnailUrl = ''
  }
}
