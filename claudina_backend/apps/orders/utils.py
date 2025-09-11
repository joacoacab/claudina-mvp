import os
from io import BytesIO
from django.conf import settings
from django.template.loader import get_template
from django.http import HttpResponse
from xhtml2pdf import pisa
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from .models import Order


def generate_order_pdf(order_id):
    """
    Genera un PDF del pedido usando reportlab.
    """
    try:
        order = Order.objects.select_related('customer').prefetch_related(
            'items__product_variant__product', 'items__product_variant__size', 'items__product_variant__color'
        ).get(id=order_id)
    except Order.DoesNotExist:
        return None

    # Crear el buffer para el PDF
    buffer = BytesIO()
    
    # Crear el documento PDF
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    elements = []
    
    # Estilos
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        spaceAfter=30,
        alignment=1  # Centrado
    )
    
    # Título
    title = Paragraph(f"Pedido #{order.order_number}", title_style)
    elements.append(title)
    elements.append(Spacer(1, 20))
    
    # Información del cliente
    customer_info = [
        ['Cliente:', order.customer.name],
        ['Teléfono:', order.customer.phone],
        ['Email:', order.customer.email or 'N/A'],
        ['Dirección:', order.customer.address or 'N/A'],
    ]
    
    customer_table = Table(customer_info, colWidths=[2*inch, 4*inch])
    customer_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.grey),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('BACKGROUND', (1, 0), (1, -1), colors.beige),
        ('TEXTCOLOR', (1, 0), (1, -1), colors.black),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
    ]))
    
    elements.append(customer_table)
    elements.append(Spacer(1, 20))
    
    # Información del pedido
    order_info = [
        ['Estado:', order.get_status_display()],
        ['Fecha de creación:', order.created_at.strftime('%d/%m/%Y %H:%M')],
        # ['Creado por:', order.created_by.get_full_name() or order.created_by.username], # Campo removido
    ]
    
    # Campos de entrega removidos del modelo
    # if order.delivery_date:
    #     order_info.append(['Fecha de entrega:', order.delivery_date.strftime('%d/%m/%Y')])
    # if order.delivery_address:
    #     order_info.append(['Dirección de entrega:', order.delivery_address])
    
    order_table = Table(order_info, colWidths=[2*inch, 4*inch])
    order_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.grey),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('BACKGROUND', (1, 0), (1, -1), colors.beige),
        ('TEXTCOLOR', (1, 0), (1, -1), colors.black),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
    ]))
    
    elements.append(order_table)
    elements.append(Spacer(1, 20))
    
    # Items del pedido
    if order.items.exists():
        # Encabezados de la tabla
        headers = ['Producto', 'Talle', 'Color', 'Cantidad', 'Precio Unit.', 'Total']
        data = [headers]
        
        # Datos de los items
        for item in order.items.all():
            product_variant = item.product_variant
            data.append([
                product_variant.product.name,
                product_variant.size.name,
                product_variant.color.name,
                str(item.quantity),
                f"${item.unit_price:,.2f}",
                f"${item.total_price:,.2f}"
            ])
        
        # Agregar fila de total
        data.append(['', '', '', '', 'TOTAL:', f"${order.total_amount:,.2f}"])
        
        # Crear tabla
        items_table = Table(data, colWidths=[2*inch, 0.8*inch, 0.8*inch, 0.8*inch, 1*inch, 1*inch])
        items_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
            ('BACKGROUND', (0, 1), (-1, -2), colors.beige),
            ('TEXTCOLOR', (0, 1), (-1, -2), colors.black),
            ('FONTNAME', (0, 1), (-1, -2), 'Helvetica'),
            ('BACKGROUND', (0, -1), (-1, -1), colors.lightgrey),
            ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ]))
        
        elements.append(items_table)
    
    # Notas del pedido
    if order.notes:
        elements.append(Spacer(1, 20))
        notes_style = ParagraphStyle(
            'Notes',
            parent=styles['Normal'],
            fontSize=10,
            spaceAfter=12,
            leftIndent=20
        )
        notes = Paragraph(f"<b>Notas:</b> {order.notes}", notes_style)
        elements.append(notes)
    
    # Construir el PDF
    doc.build(elements)
    
    # Obtener el contenido del PDF
    pdf = buffer.getvalue()
    buffer.close()
    
    return pdf


def generate_order_pdf_response(order_id):
    """
    Genera una respuesta HTTP con el PDF del pedido.
    """
    pdf_content = generate_order_pdf(order_id)
    
    if pdf_content is None:
        return None
    
    response = HttpResponse(pdf_content, content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="pedido_{order_id}.pdf"'
    
    return response


def generate_order_pdf_template(order_id):
    """
    Genera un PDF usando una plantilla HTML (alternativa).
    """
    try:
        order = Order.objects.select_related('customer').prefetch_related(
            'items__product_variant__product', 'items__product_variant__size', 'items__product_variant__color'
        ).get(id=order_id)
    except Order.DoesNotExist:
        return None

    # Renderizar la plantilla HTML
    template = get_template('orders/order_pdf.html')
    context = {'order': order}
    html = template.render(context)
    
    # Crear el PDF
    result = BytesIO()
    pdf = pisa.pisaDocument(BytesIO(html.encode("UTF-8")), result)
    
    if not pdf.err:
        return result.getvalue()
    
    return None 