import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductoService, Producto } from '../../services/producto.service';
import { ChangeDetectorRef } from '@angular/core';


@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [
    CommonModule,          // *ngFor, *ngIf, pipes
    ReactiveFormsModule    // formGroup, ngSubmit
  ],
  templateUrl: './productos.component.html'
})

export class ProductosComponent implements OnInit {

  productos: Producto[] = [];
  formulario!: FormGroup;
  productoEditandoId: number | null = null;

  constructor(
    private productoService: ProductoService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarProductos();

    this.formulario = this.fb.group({
      nombre: ['', Validators.required],
      precio: [0, [Validators.required, Validators.min(1)]],
      stock: [0, [Validators.required, Validators.min(0)]]
    });
  }

  cargarProductos(): void {
    this.productoService.listar().subscribe({
      next: data => {
        this.productos = data;

        //  FUERZA RENDER
        this.cdr.detectChanges();
      },
      error: err => console.error(err)
    });
  }



  crearProducto(): void {
    if (this.formulario.invalid) return;

    const datos = this.formulario.value;

    if (this.productoEditandoId === null) {
      // CREAR
      this.productoService.crear(datos).subscribe(() => {
        this.resetFormulario();
        this.cargarProductos();
      });
    } else {
      this.productoService.actualizar(this.productoEditandoId, datos).subscribe(() => {

        const index = this.productos.findIndex(
          p => p.id === this.productoEditandoId
        );

        if (index !== -1) {
          this.productos[index] = {
            id: this.productoEditandoId!,
            ...datos
          };
        }

        this.resetFormulario();
      });
    }



  }

  resetFormulario(): void {
    this.formulario.reset({ precio: 0, stock: 0 });
    this.productoEditandoId = null;
  }


  eliminarProducto(id: number): void {
    if (!confirm('¿Seguro que deseas eliminar este producto?')) {
      return;
    }

    this.productoService.eliminar(id).subscribe({
      next: () => this.cargarProductos(),
      error: err => console.error('Error al eliminar producto', err)
    });
  }

  editarProducto(producto: Producto): void {
    this.productoEditandoId = producto.id;

    this.formulario.patchValue({
      nombre: producto.nombre,
      precio: producto.precio,
      stock: producto.stock
    });
  }


}
